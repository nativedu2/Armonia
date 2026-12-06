package com.acordes.armonia;

import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import java.util.ArrayList;
import java.util.List;

/* loaded from: classes.dex */
public final class Player {
    private static final long LOOKAHEAD = 220;
    private static final long UI_LAG = 90;
    private int bar;
    private final Callback cb;
    private long nextBarFrame;
    private long nextBarMs;
    private final Handler h = new Handler(Looper.getMainLooper());
    private List<Item> items = new ArrayList();
    private Rhythm rhythm = Rhythm.POP;
    private int bpm = 100;
    private boolean loop = true;
    private boolean drums = true;
    private boolean bass = true;
    private boolean playing = false;
    private int scaleRoot = 0;
    private int lastMel = -1;
    private int[] scaleSemis = Theory.MAJOR;

    public interface Callback {
        void onBeat(int i, int i2);

        void onChord(int i);

        void onStop();
    }

    public static final class Item {
        public int[] dia;
        final int[] frets;
        final String q;
        public Rhythm rhythm;
        final int rootPc;

        public Item(int[] iArr, int i, String str) {
            this.frets = iArr;
            this.rootPc = i;
            this.q = str;
        }
    }

    public void setScale(int i, int[] iArr) {
        this.scaleRoot = i;
        this.scaleSemis = iArr;
    }

    public Player(Callback callback) {
        this.cb = callback;
    }

    public void setItems(List<Item> list) {
        this.items = new ArrayList(list);
    }

    public void setRhythm(Rhythm rhythm) {
        this.rhythm = rhythm;
    }

    public Rhythm getRhythm() {
        return this.rhythm;
    }

    public void setBpm(int i) {
        this.bpm = Math.max(30, Math.min(260, i));
    }

    public int getBpm() {
        return this.bpm;
    }

    public void setLoop(boolean z) {
        this.loop = z;
    }

    public void setDrums(boolean z) {
        this.drums = z;
    }

    public void setBass(boolean z) {
        this.bass = z;
    }

    public boolean isPlaying() {
        return this.playing;
    }

    public void start() {
        if (!this.items.isEmpty()) {
            stopInternal();
            this.playing = true;
            this.bar = 0;
            this.nextBarMs = SystemClock.uptimeMillis() + 160;
            this.nextBarFrame = Synth.get().frame() + 7056 + 2048;
            scheduleBar();
        }
    }

    public void stop() {
        boolean z = this.playing;
        stopInternal();
        Synth.get().stopAll();
        if (z) {
            this.cb.onStop();
        }
    }

    private void stopInternal() {
        this.playing = false;
        this.h.removeCallbacksAndMessages(null);
    }

    /* JADX INFO: Access modifiers changed from: private */
    public void scheduleBar() {
        int bassNote;
        if (this.playing && !this.items.isEmpty()) {
            int size = this.items.size();
            if (this.bar >= size && !this.loop) {
                this.h.postAtTime(new Runnable() { // from class: com.acordes.armonia.Player.1
                    @Override // java.lang.Runnable
                    public void run() {
                        Player.this.stop();
                    }
                }, this.nextBarMs);
                return;
            }
            final int i = this.bar % size;
            Rhythm rhythm = this.items.get(i).rhythm != null ? this.items.get(i).rhythm : this.rhythm;
            final int i2 = rhythm.beats;
            double barSec = barSec(rhythm, this.bpm);
            long j = (long) (44100.0d * barSec);
            long j2 = (long) (1000.0d * barSec);
            Item item = this.items.get(i);
            Item item2 = this.items.get((i + 1) % size);
            long j3 = this.nextBarFrame;
            double d = barSec / rhythm.steps;
            int[] midis = Voicing.midis(item.frets);
            int mod12 = Theory.mod12(item.rootPc - 9) + 33;
            int mod122 = Theory.mod12(item2.rootPc - 9) + 33;
            if (!Theory.isMinorQ(item.q) && item.q.startsWith("sus")) {
            }
            boolean z = item.q.contains("7") || item.q.equals("9") || item.q.equals("13") || item.q.equals("m9") || item.q.equals("m11");
            if (item.q.equals("maj7") || item.q.equals("maj9") || item.q.equals("mMaj7") || z) {
            }
            if (item.q.contains("b5") || item.q.startsWith("dim") || item.q.equals("aug")) {
            }
            Synth synth = Synth.get();
            int i3 = 0;
            while (true) {
                int i4 = i3;
                if (i4 >= rhythm.steps) {
                    break;
                }
                double d2 = i4 * d;
                if (rhythm.swing > 0.0f && i4 % 2 == 1) {
                    d2 += rhythm.swing * d;
                }
                long j4 = ((long) (d2 * 44100.0d)) + j3;
                guitar(synth, rhythm.gtr.charAt(i4), midis, j4, item, mod12);
                if (this.bass && (bassNote = bassNote(rhythm.bass.charAt(i4), (int) ((i4 * i2) / rhythm.steps), item, item2)) > 0) {
                    synth.bassAt(bassNote, j4, 1.1f, (float) Math.min(0.9d, 2.2d * d));
                }
                char charAt = rhythm.mel.charAt(i4);
                if (charAt != '-') {
                    int melodyNote = melodyNote(charAt, item, this.scaleRoot, item.dia != null ? item.dia : this.scaleSemis);
                    if (melodyNote > 0) {
                        int i5 = i4 + 1;
                        while (i5 < rhythm.steps && rhythm.mel.charAt(i5) == '-') {
                            i5++;
                        }
                        synth.melodyAt(melodyNote, j4, 0.95f, (float) Math.min(1.6d, ((i5 - i4) * d) + 0.08d), rhythm.art.charAt(i4), this.lastMel);
                        this.lastMel = melodyNote;
                    }
                }
                if (this.drums) {
                    char charAt2 = rhythm.kick.charAt(i4);
                    char charAt3 = rhythm.snare.charAt(i4);
                    char charAt4 = rhythm.hat.charAt(i4);
                    if (charAt2 != '-') {
                        synth.drumAt(0, j4, charAt2 == 'K' ? 1.0f : 0.55f);
                    }
                    if (charAt3 != '-') {
                        synth.drumAt(1, j4, charAt3 == 'S' ? 1.0f : 0.5f);
                    }
                    if (charAt4 != '-') {
                        synth.drumAt(2, j4, charAt4 == 'H' ? 1.0f : 0.55f);
                    }
                }
                i3 = i4 + 1;
            }
            long j5 = UI_LAG + this.nextBarMs;
            this.h.postAtTime(new Runnable() { // from class: com.acordes.armonia.Player.2
                @Override // java.lang.Runnable
                public void run() {
                    if (Player.this.playing) {
                        Player.this.cb.onChord(i);
                    }
                }
            }, j5);
            for (int i6x = 0; i6x < i2; i6x++) { final int i6 = i6x;
                this.h.postAtTime(new Runnable() { // from class: com.acordes.armonia.Player.3
                    @Override // java.lang.Runnable
                    public void run() {
                        if (Player.this.playing) {
                            Player.this.cb.onBeat(i6, i2);
                        }
                    }
                }, ((i6 * j2) / i2) + j5);
            }
            this.nextBarMs += j2;
            this.nextBarFrame += j;
            this.bar++;
            this.h.postAtTime(new Runnable() { // from class: com.acordes.armonia.Player.4
                @Override // java.lang.Runnable
                public void run() {
                    Player.this.scheduleBar();
                }
            }, this.nextBarMs - LOOKAHEAD);
        }
    }

    public static double barSec(Rhythm rhythm, int i) {
        return rhythm.beats == 12 ? 720.0d / (i * 1.6d) : (rhythm.beats == 2 && rhythm.steps % 3 == 0) ? 120.0d / (i * 0.66d) : (rhythm.beats * 60.0d) / i;
    }

    public static int melodyNote(char c, Item item, int i, int[] iArr) {
        if (Theory.isDegreeToken(c)) {
            return Theory.degreeTokenMidi(c, i, iArr);
        }
        if (c >= 192 && c <= 255) {
            int mod12 = Theory.mod12(i) + 60;
            if (mod12 > 66) {
                mod12 -= 12;
            }
            return mod12 + ((c - 192) - 12);
        }
        if (c >= 'a' && c <= 'i') {
            int i2 = c - 97;
            int mod122 = Theory.mod12(i) + 60;
            if (mod122 > 66) {
                mod122 -= 12;
            }
            return mod122 + iArr[i2 % 7] + ((i2 / 7) * 12);
        }
        return melodyNote(c, item);
    }

    public static int melodyNote(char c, Item item) {
        int i;
        int i2;
        int i3;
        if (c < '1' || c > '9') {
            return -1;
        }
        int mod12 = Theory.mod12(item.rootPc + 0) + 60;
        if (mod12 > 66) {
            mod12 -= 12;
        }
        boolean isMinorQ = Theory.isMinorQ(item.q);
        boolean z = (item.q.contains("7") && !item.q.contains("maj7")) || item.q.equals("9") || item.q.equals("13") || item.q.equals("m9") || item.q.equals("m11");
        if (item.q.contains("b5") || item.q.startsWith("dim")) {
            i = 6;
        } else {
            i = item.q.equals("aug") ? 8 : 7;
        }
        int[] iArr = new int[9];
        iArr[0] = 0;
        iArr[1] = 2;
        if (isMinorQ) {
            i2 = 3;
        } else {
            i2 = item.q.startsWith("sus4") ? 5 : 4;
        }
        iArr[2] = i2;
        iArr[3] = 5;
        iArr[4] = i;
        if (!isMinorQ || item.q.startsWith("dim")) {
        }
        iArr[5] = 9;
        if (item.q.equals("dim7")) {
            i3 = 9;
        } else {
            i3 = (z || (!item.q.contains("maj") && isMinorQ)) ? 10 : 11;
        }
        iArr[6] = i3;
        iArr[7] = 12;
        iArr[8] = 14;
        return mod12 + iArr[c - '1'];
    }

    public static char fretToken(int i, int i2) {
        int mod12 = Theory.mod12(i2) + 60;
        if (mod12 > 66) {
            mod12 -= 12;
        }
        return (char) (Math.max(-12, Math.min(51, i - mod12)) + 192 + 12);
    }

    public static int bassNote(char c, int i, Item item, Item item2) {
        int i2;
        int i3;
        int i4;
        int i5;
        int mod12 = Theory.mod12(item.rootPc - 9) + 33;
        int mod122 = Theory.mod12(item2.rootPc - 9) + 33;
        if (Theory.isMinorQ(item.q)) {
            i2 = 3;
        } else {
            i2 = item.q.startsWith("sus") ? 5 : 4;
        }
        boolean z = item.q.contains("7") || item.q.equals("9") || item.q.equals("13") || item.q.equals("m9") || item.q.equals("m11");
        if (item.q.equals("maj7") || item.q.equals("maj9") || item.q.equals("mMaj7")) {
            i3 = 11;
        } else {
            i3 = z ? 10 : 12;
        }
        if (item.q.contains("b5") || item.q.startsWith("dim")) {
            i4 = 6;
        } else {
            i4 = item.q.equals("aug") ? 8 : 7;
        }
        switch (c) {
            case '3':
                return mod12 + i2;
            case '5':
                return mod12 + i4;
            case '6':
                return mod12 + 9;
            case '7':
                return mod12 + i3;
            case '8':
                return mod12 + 12;
            case 'A':
                return mod122 - 1;
            case 'L':
                int i6 = i % 4;
                if (i6 == 0) {
                    i5 = mod12;
                } else if (i6 == 1) {
                    i5 = i2 + mod12;
                } else if (i6 == 2) {
                    i5 = mod12 + i4;
                } else {
                    i5 = mod122 > mod12 ? mod122 - 1 : mod122 + 1;
                }
                return i5;
            case 'R':
                return mod12;
            default:
                return -1;
        }
    }

    private static void guitar(Synth synth, char c, int[] iArr, long j, Item item, int i) {}

    private static float pan(int i, int i2) {
        if (i2 <= 1) {
            return 0.0f;
        }
        return (-0.35f) + ((0.7f * i) / (i2 - 1));
    }
}
