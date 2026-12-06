package com.acordes.armonia;
public final class Synth {
    public static final int SR = 44100;
    static final Synth I = new Synth();
    public static Synth get() { return I; }
    public long frame() { return 0; }
    public void noteAt(int m, long f, float g, float d, float pan) {}
    public void bassAt(int m, long f, float g, float d) {}
    public void melodyAt(int m, long f, float g, float d, char c, int last) {}
    public void drumAt(int i, long f, float g) {}
    public void stopAll() {}
}
