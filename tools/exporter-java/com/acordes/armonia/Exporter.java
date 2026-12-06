package com.acordes.armonia;

import java.io.*;
import java.util.*;

/** Vuelca los datos del núcleo real de Armonía a JSON y genera vectores de prueba. */
public class Exporter {
    static String q(String s) {
        StringBuilder b = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            if (c == '"' || c == '\\') b.append('\\').append(c);
            else if (c < 32 || c > 126) b.append(String.format("\\u%04x", (int) c));
            else b.append(c);
        }
        return b.append('"').toString();
    }
    static String arr(int[] a) {
        StringBuilder b = new StringBuilder("[");
        for (int i = 0; i < a.length; i++) { if (i > 0) b.append(','); b.append(a[i]); }
        return b.append(']').toString();
    }
    static String sarr(String[] a) {
        StringBuilder b = new StringBuilder("[");
        for (int i = 0; i < a.length; i++) { if (i > 0) b.append(','); b.append(q(a[i])); }
        return b.append(']').toString();
    }
    static String rh(Rhythm r) {
        return "{\"name\":" + q(r.name) + ",\"beats\":" + r.beats + ",\"steps\":" + r.steps + ",\"swing\":" + r.swing
                + ",\"gtr\":" + q(r.gtr) + ",\"bass\":" + q(r.bass) + ",\"kick\":" + q(r.kick) + ",\"snare\":" + q(r.snare)
                + ",\"hat\":" + q(r.hat) + ",\"mel\":" + q(r.mel) + ",\"art\":" + q(r.art) + "}";
    }
    static String chord(Theory.Chord c) {
        return "[" + c.rel + "," + c.letterOff + "," + q(c.q) + "," + c.origin + "," + (c.label == null ? "null" : q(c.label)) + "]";
    }
    static String chords(List<Theory.Chord> l) {
        StringBuilder b = new StringBuilder("[");
        for (int i = 0; i < l.size(); i++) { if (i > 0) b.append(','); b.append(chord(l.get(i))); }
        return b.append(']').toString();
    }
    static String voicings(List<int[]> l) {
        StringBuilder b = new StringBuilder("[");
        for (int i = 0; i < l.size(); i++) { if (i > 0) b.append(','); b.append(arr(l.get(i))); }
        return b.append(']').toString();
    }

    public static void main(String[] a) throws Exception {
        String out = a[0];
        // ---------- datos ----------
        StringBuilder d = new StringBuilder("{");
        d.append("\"scales\":[");
        for (int i = 0; i < Theory.SCALES.length; i++) {
            Theory.Scale s = Theory.SCALES[i];
            if (i > 0) d.append(',');
            d.append("{\"name\":" + q(s.name) + ",\"cat\":" + q(s.cat) + ",\"tones\":" + sarr(s.tones) + ",\"desc\":" + q(s.desc) + "}");
        }
        d.append("],\"scaleCats\":" + sarr(Theory.SCALE_CATS));
        d.append(",\"modes\":[");
        for (int i = 0; i < Theory.MODES.length; i++) {
            if (i > 0) d.append(',');
            d.append("{\"name\":" + q(Theory.MODES[i].name) + ",\"short\":" + q(Theory.MODES[i].shortName) + ",\"semis\":" + arr(Theory.MODES[i].semis) + "}");
        }
        d.append("],\"qualities\":[");
        int k = 0;
        for (Theory.Quality qq : Theory.Q.values()) {
            if (k++ > 0) d.append(',');
            d.append("{\"id\":" + q(qq.id) + ",\"sym\":" + q(qq.sym) + ",\"name\":" + q(qq.name) + ",\"tones\":" + sarr(qq.tones) + "}");
        }
        d.append("],\"styles\":[");
        for (int i = 0; i < ProgressionDB.STYLES.length; i++) {
            ProgressionDB.Style st = ProgressionDB.STYLES[i];
            if (i > 0) d.append(',');
            d.append("{\"name\":" + q(st.name) + ",\"desc\":" + q(st.desc) + ",\"progs\":[");
            for (int j = 0; j < st.progs.length; j++) {
                ProgressionDB.Prog p = st.progs[j];
                if (j > 0) d.append(',');
                d.append("{\"name\":" + q(p.name) + ",\"minor\":" + p.minor + ",\"key\":" + q(p.key) + ",\"bpm\":" + p.bpm + ",\"tokens\":" + q(p.tokens) + ",\"desc\":" + q(p.desc) + "}");
            }
            d.append("]}");
        }
        d.append("]");
        // ritmos: todos los únicos + índice por estilo
        LinkedHashMap<Rhythm, Integer> idx = new LinkedHashMap<>();
        for (Rhythm r : Rhythm.BASICS) idx.putIfAbsent(r, idx.size());
        for (Rhythm[] rs : Rhythm.BY_STYLE.values()) for (Rhythm r : rs) idx.putIfAbsent(r, idx.size());
        d.append(",\"rhythms\":[");
        k = 0;
        for (Rhythm r : idx.keySet()) { if (k++ > 0) d.append(','); d.append(rh(r)); }
        d.append("],\"basics\":[");
        for (int i = 0; i < Rhythm.BASICS.length; i++) { if (i > 0) d.append(','); d.append(idx.get(Rhythm.BASICS[i])); }
        d.append("],\"byStyle\":{");
        k = 0;
        for (Map.Entry<String, Rhythm[]> e : Rhythm.BY_STYLE.entrySet()) {
            if (k++ > 0) d.append(',');
            int[] ii = new int[e.getValue().length];
            for (int i = 0; i < ii.length; i++) ii[i] = idx.get(e.getValue()[i]);
            d.append(q(e.getKey()) + ":" + arr(ii));
        }
        d.append("},\"lickCats\":" + sarr(Licks.CATS));
        d.append(",\"licks\":[");
        for (int i = 0; i < Licks.ALL.size(); i++) {
            Licks.Lick l = Licks.ALL.get(i);
            if (i > 0) d.append(',');
            int[] mel = new int[l.mel.length()];
            for (int j = 0; j < mel.length; j++) mel[j] = l.mel.charAt(j);
            d.append("{\"cat\":" + q(l.cat) + ",\"name\":" + q(l.name) + ",\"scale\":" + q(l.scaleName) + ",\"mel\":" + arr(mel)
                    + ",\"art\":" + q(l.art) + ",\"desc\":" + q(l.desc) + "}");
        }
        d.append("]}");
        try (Writer w = new OutputStreamWriter(new FileOutputStream(out + "/data.json"), "UTF-8")) { w.write(d.toString()); }

        // ---------- vectores de prueba ----------
        StringBuilder v = new StringBuilder("{");
        v.append("\"forChord\":{");
        k = 0;
        for (int nb = 0; nb < 2; nb++) {
            Voicing.noBarre = nb == 1;
            for (int r = 0; r < 12; r++) for (String qq : Theory.Q.keySet()) {
                if (k++ > 0) v.append(',');
                v.append(q(nb + ":" + r + ":" + qq) + ":" + voicings(Voicing.forChord(r, qq)));
            }
        }
        Voicing.noBarre = false;
        Voicing.capo = 3;
        for (int r = 0; r < 12; r++) for (String qq : new String[]{"maj", "m", "7", "m7b5"}) {
            v.append(',' + q("c3:" + r + ":" + qq) + ":" + voicings(Voicing.forChord(r, qq)));
        }
        Voicing.capo = 0;
        v.append("},\"caged\":{");
        k = 0;
        for (int r = 0; r < 12; r++) for (String qq : Theory.Q.keySet()) {
            if (k++ > 0) v.append(',');
            List<Voicing.Caged> cs = Voicing.caged(r, qq);
            StringBuilder b = new StringBuilder("[");
            for (int i = 0; i < cs.size(); i++) { if (i > 0) b.append(','); b.append("[" + q("" + cs.get(i).shape) + "," + arr(cs.get(i).frets) + "," + cs.get(i).exact + "]"); }
            v.append(q(r + ":" + qq) + ":" + b + "]");
        }
        v.append("},\"roman\":{");
        LinkedHashSet<String> toks = new LinkedHashSet<>();
        for (ProgressionDB.Style st : ProgressionDB.STYLES) for (ProgressionDB.Prog p : st.progs) toks.addAll(Arrays.asList(p.toks()));
        k = 0;
        for (String t : toks) { if (k++ > 0) v.append(','); v.append(q(t) + ":" + chord(Theory.parseRoman(t))); }
        v.append("},\"palette\":{");
        k = 0;
        for (int m = 0; m < Theory.MODES.length; m++) for (int z = 0; z < 2; z++) {
            if (k++ > 0) v.append(',');
            StringBuilder b = new StringBuilder("[");
            List<Object[]> pl = Theory.palette(m, z == 1);
            for (int i = 0; i < pl.size(); i++) {
                if (i > 0) b.append(',');
                @SuppressWarnings("unchecked") List<Theory.Chord> cl = (List<Theory.Chord>) pl.get(i)[1];
                b.append("[" + q((String) pl.get(i)[0]) + "," + chords(cl) + "," + pl.get(i)[2] + "]");
            }
            v.append(q(m + ":" + z) + ":" + b + "]");
        }
        v.append("},\"origin\":{");
        k = 0;
        for (String t : toks) for (int m : new int[]{0, 5}) {
            if (k++ > 0) v.append(',');
            v.append(q(t + "@" + m) + ":" + Theory.detectOrigin(Theory.parseRoman(t), m));
        }
        v.append("},\"names\":{");
        k = 0;
        for (String key : new String[]{"C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B", "C#", "G#"})
            for (String t : toks) {
                if (k++ > 0) v.append(',');
                Theory.Chord c = Theory.parseRoman(t);
                v.append(q(key + "|" + t) + ":[" + q(c.name(key)) + "," + q(c.roman()) + "," + sarr(c.notes(key)) + "]");
            }
        v.append("},\"scaleNotes\":{");
        k = 0;
        for (Theory.Scale s : Theory.SCALES) for (String key : new String[]{"C", "F#", "Bb", "Eb", "A", "Db"}) {
            if (k++ > 0) v.append(',');
            v.append(q(s.name + "|" + key) + ":[" + sarr(s.notes(key)) + "," + arr(s.semis) + "," + arr(Theory.diatonicMap(s)) + "]");
        }
        v.append("},\"forStyle\":{");
        k = 0;
        for (ProgressionDB.Style st : ProgressionDB.STYLES) {
            if (k++ > 0) v.append(',');
            List<Rhythm> l = Rhythm.forStyle(st.name);
            StringBuilder b = new StringBuilder("[");
            for (int i = 0; i < l.size(); i++) { if (i > 0) b.append(','); b.append(rh(l.get(i))); }
            v.append(q(st.name) + ":" + b + "]");
        }
        v.append("},\"apply\":[");
        Rhythm[] rs = {Rhythm.POP, Rhythm.BL_SHUF, Rhythm.JZ_WALTZ, Rhythm.FL_BULERIA, Rhythm.FUNK16};
        k = 0;
        for (int li = 0; li < Licks.ALL.size(); li += 7) for (Rhythm r : rs) for (int sh : new int[]{0, 2, -3}) {
            if (k++ > 0) v.append(',');
            v.append("[" + li + "," + q(r.name) + "," + sh + "," + rh(Licks.apply(r, Licks.ALL.get(li), sh)) + "]");
        }
        v.append("],\"notes\":[");
        k = 0;
        for (int li = 0; li < Licks.ALL.size(); li += 3) {
            Licks.Lick l = Licks.ALL.get(li);
            for (int root : new int[]{0, 4, 9}) {
                int[] dia = Theory.diatonicMap(l.scale);
                StringBuilder b = new StringBuilder("[");
                for (int j = 0; j < l.mel.length(); j++) {
                    if (j > 0) b.append(',');
                    char c = l.mel.charAt(j);
                    b.append(c == '-' ? -1 : Player.melodyNote(c, new Player.Item(new int[]{-1, 3, 2, 0, 1, 0}, root, "maj"), root, dia));
                }
                if (k++ > 0) v.append(',');
                v.append("[" + li + "," + root + "," + b + "]]");
            }
        }
        v.append("],\"bass\":[");
        k = 0;
        for (String qq : Theory.Q.keySet()) for (char c : "R3578AL6".toCharArray()) for (int beat = 0; beat < 4; beat++) {
            if (k++ > 0) v.append(',');
            v.append("[" + q(qq) + "," + q("" + c) + "," + beat + "," + Player.bassNote(c, beat, new Player.Item(new int[6], 2, qq), new Player.Item(new int[6], 7, "m")) + "]");
        }
        v.append("],\"melChord\":[");
        k = 0;
        for (String qq : Theory.Q.keySet()) for (char c = '1'; c <= '9'; c++) {
            if (k++ > 0) v.append(',');
            v.append("[" + q(qq) + "," + q("" + c) + "," + Player.melodyNote(c, new Player.Item(new int[6], 5, qq)) + "]");
        }
        v.append("],\"barSec\":[");
        k = 0;
        for (Rhythm r : idx.keySet()) { if (k++ > 0) v.append(','); v.append("[" + q(r.name) + "," + Player.barSec(r, 100) + "]"); }
        v.append("]}");
        try (Writer w = new OutputStreamWriter(new FileOutputStream(out + "/vectors.json"), "UTF-8")) { w.write(v.toString()); }
        System.out.println("estilos " + ProgressionDB.STYLES.length + " ritmos " + idx.size() + " fraseos " + Licks.ALL.size() + " escalas " + Theory.SCALES.length);
    }
}
