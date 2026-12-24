package com.blankcanvas.studio;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.ImageFormat;
import android.media.Image;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.util.Base64;
import java.io.File;
import java.io.IOException;
import java.nio.ByteBuffer;

final class TimelapseEncoder {
    private final File file;
    private final int width;
    private final int height;
    private final int fps;
    private final int[] pixels;
    private final MediaCodec.BufferInfo output = new MediaCodec.BufferInfo();
    private MediaCodec codec;
    private MediaMuxer muxer;
    private int track = -1;
    private int frames;

    TimelapseEncoder(File file, int width, int height, int fps) throws IOException {
        this.file = file;
        this.width = width;
        this.height = height;
        this.fps = fps;
        this.pixels = new int[width * height];
        try {
            MediaFormat format = MediaFormat.createVideoFormat(MediaFormat.MIMETYPE_VIDEO_AVC, width, height);
            format.setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Flexible);
            format.setInteger(MediaFormat.KEY_BIT_RATE, 1600000);
            format.setInteger(MediaFormat.KEY_FRAME_RATE, fps);
            format.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 1);
            codec = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_VIDEO_AVC);
            codec.configure(format, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
            muxer = new MediaMuxer(file.getAbsolutePath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
            codec.start();
        } catch (IOException | RuntimeException problem) {
            close(false);
            throw problem;
        }
    }

    void write(String png) throws IOException {
        if (frames >= 100 || png == null || png.length() > 2000000) throw new IOException("Frame limit");
        byte[] bytes = Base64.decode(png, Base64.DEFAULT);
        Bitmap picture = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
        if (picture == null) throw new IOException("Invalid image");
        try {
            if (picture.getWidth() != width || picture.getHeight() != height) throw new IOException("Frame size changed");
            picture.getPixels(pixels, 0, width, 0, 0, width, height);
        } finally {
            picture.recycle();
        }
        int slot = nextInput();
        try (Image input = codec.getInputImage(slot)) {
            if (input == null || input.getFormat() != ImageFormat.YUV_420_888) throw new IOException("Encoder input unavailable");
            Image.Plane[] planes = input.getPlanes();
            ByteBuffer y = planes[0].getBuffer(), u = planes[1].getBuffer(), v = planes[2].getBuffer();
            int ys = planes[0].getRowStride(), us = planes[1].getRowStride(), vs = planes[2].getRowStride();
            int yp = planes[0].getPixelStride(), up = planes[1].getPixelStride(), vp = planes[2].getPixelStride();
            int yo = y.position(), uo = u.position(), vo = v.position();
            for (int row = 0; row < height; row += 2) {
                for (int col = 0; col < width; col += 2) {
                    int totalRed = 0, totalGreen = 0, totalBlue = 0;
                    for (int j = 0; j < 2; j++) {
                        for (int i = 0; i < 2; i++) {
                            int rgb = pixels[(row + j) * width + col + i];
                            int red = rgb >> 16 & 255, green = rgb >> 8 & 255, blue = rgb & 255;
                            int luma = ((66 * red + 129 * green + 25 * blue + 128) >> 8) + 16;
                            y.put(yo + (row + j) * ys + (col + i) * yp, (byte) luma);
                            totalRed += red;
                            totalGreen += green;
                            totalBlue += blue;
                        }
                    }
                    int cb = ((-38 * totalRed - 74 * totalGreen + 112 * totalBlue + 512) >> 10) + 128;
                    int cr = ((112 * totalRed - 94 * totalGreen - 18 * totalBlue + 512) >> 10) + 128;
                    u.put(uo + row / 2 * us + col / 2 * up, (byte) cb);
                    v.put(vo + row / 2 * vs + col / 2 * vp, (byte) cr);
                }
            }
        }
        codec.queueInputBuffer(slot, 0, width * height * 3 / 2, presentationTime(), 0);
        frames++;
        drain(false);
    }

    private long presentationTime() { return (long) frames * 1000000 / fps; }

    private int nextInput() throws IOException {
        for (int attempt = 0; attempt < 30; attempt++) {
            int slot = codec.dequeueInputBuffer(30000);
            if (slot >= 0) return slot;
            drain(false);
        }
        throw new IOException("Encoder did not accept a frame");
    }

    private void drain(boolean finish) throws IOException {
        int waits = 0;
        while (waits < 60) {
            int index = codec.dequeueOutputBuffer(output, finish ? 30000 : 0);
            if (index == MediaCodec.INFO_TRY_AGAIN_LATER) {
                if (!finish) return;
                waits++;
            } else if (index == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                if (track >= 0) throw new IOException("Output format changed twice");
                track = muxer.addTrack(codec.getOutputFormat());
                muxer.start();
            } else if (index >= 0) {
                boolean ended = (output.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0;
                if (output.size > 0 && (output.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) == 0) {
                    ByteBuffer frame = codec.getOutputBuffer(index);
                    if (frame == null || track < 0) throw new IOException("Video output unavailable");
                    frame.position(output.offset);
                    frame.limit(output.offset + output.size);
                    muxer.writeSampleData(track, frame, output);
                }
                codec.releaseOutputBuffer(index, false);
                if (ended) return;
            }
        }
        throw new IOException("Encoder did not finish");
    }

    File finish() throws IOException {
        boolean keep = false;
        try {
            if (frames < 2) throw new IOException("No video frames");
            codec.queueInputBuffer(nextInput(), 0, 0, presentationTime(), MediaCodec.BUFFER_FLAG_END_OF_STREAM);
            drain(true);
            if (track < 0) throw new IOException("No video track");
            muxer.stop();
            track = -1;
            keep = true;
            return file;
        } finally {
            close(keep);
        }
    }

    void close(boolean keep) {
        if (codec != null) {
            try { codec.stop(); } catch (RuntimeException ignored) { }
            try { codec.release(); } catch (RuntimeException ignored) { }
            codec = null;
        }
        if (muxer != null) {
            if (track >= 0) {
                try { muxer.stop(); } catch (RuntimeException ignored) { }
            }
            try { muxer.release(); } catch (RuntimeException ignored) { }
            muxer = null;
        }
        if (!keep) file.delete();
    }
}
