package com.acordes.armonia;

import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;

/* loaded from: classes.dex */
public final class Theory {
    public static final String[] CIRCLE_MAJ;
    public static final String[] CIRCLE_MIN;
    public static final String[] CIRCLE_SIG;
    public static final char DEG0 = 1024;
    public static final Mode[] MODES;
    private static final String[] NUMS;
    public static final String[] ORIGIN_NAMES;
    public static final int ORIGIN_SECONDARY = 9;
    public static final int ORIGIN_SPECIAL = 11;
    public static final int ORIGIN_TRITONE = 10;
    static final int[] SEQ;
    public static final String[] LETTERS = {"C", "D", "E", "F", "G", "A", "B"};
    public static final int[] LETTER_PC = {0, 2, 4, 5, 7, 9, 11};
    public static final String[] LATIN = {"Do", "Re", "Mi", "Fa", "Sol", "La", "Si"};
    public static final String[] SHARP = {"C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"};
    public static final String[] FLAT = {"C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"};
    public static final String[] KEY_MAJOR = {"C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"};
    public static final String[] KEY_MINOR = {"C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"};
    public static final int[] MAJOR = {0, 2, 4, 5, 7, 9, 11};
    static final String[] RN = {"I", "II", "III", "IV", "V", "VI", "VII"};
    public static boolean latin = false;
    public static final String[] SCALE_CATS = {"Diatónicas", "Modos", "Pentatónicas y blues", "Jazz", "Exóticas", "Simétricas"};
    public static final Scale[] SCALES = {new Scale("Mayor", "Diatónicas", "1 2 3 4 5 6 7", "La escala base de la música occidental. Brillante y estable."), new Scale("Menor natural", "Diatónicas", "1 2 b3 4 5 b6 b7", "Relativa menor del modo mayor. Melancólica y profunda."), new Scale("Menor armónica", "Diatónicas", "1 2 b3 4 5 b6 7", "Séptima elevada que crea la sensible y el V7 en menor."), new Scale("Menor melódica", "Diatónicas", "1 2 b3 4 5 6 7", "Menor jazzística: sexta y séptima mayores."), new Scale("Jónico", "Modos", "1 2 3 4 5 6 7", "Primer modo griego, idéntico a la escala mayor."), new Scale("Dórico", "Modos", "1 2 b3 4 5 6 b7", "Menor con sexta mayor. Funk, jazz modal, rock."), new Scale("Frigio", "Modos", "1 b2 b3 4 5 b6 b7", "Segunda menor oscura. Metal y sabor español."), new Scale("Lidio", "Modos", "1 2 3 #4 5 6 7", "Mayor con cuarta aumentada. Etéreo, cinematográfico."), new Scale("Mixolidio", "Modos", "1 2 3 4 5 6 b7", "Mayor con séptima menor. Rock, blues y country."), new Scale("Eólico", "Modos", "1 2 b3 4 5 b6 b7", "Sexto modo: la menor natural."), new Scale("Locrio", "Modos", "1 b2 b3 4 b5 b6 b7", "Quinta disminuida. Inestable y tenso."), new Scale("Pentatónica mayor", "Pentatónicas y blues", "1 2 3 5 6", "Cinco notas sin semitonos. Country, pop, folk."), new Scale("Pentatónica menor", "Pentatónicas y blues", "1 b3 4 5 b7", "La escala del rock y del blues."), new Scale("Blues menor", "Pentatónicas y blues", "1 b3 4 b5 5 b7", "Pentatónica menor con la blue note (♭5)."), new Scale("Blues mayor", "Pentatónicas y blues", "1 2 b3 3 5 6", "Pentatónica mayor con tercera menor de paso."), new Scale("Pentatónica dominante", "Pentatónicas y blues", "1 2 3 5 b7", "Para acordes de séptima dominante."), new Scale("Bebop dominante", "Jazz", "1 2 3 4 5 6 b7 7", "Mixolidio con séptima mayor de paso."), new Scale("Bebop mayor", "Jazz", "1 2 3 4 5 #5 6 7", "Mayor con quinta aumentada de paso."), new Scale("Lidio dominante", "Jazz", "1 2 3 #4 5 6 b7", "Para dominantes con #11 y sustitutos tritonales."), new Scale("Alterada", "Jazz", "1 b2 #2 3 #4 #5 b7", "Superlocria: todas las tensiones alteradas del V7."), new Scale("Lidio aumentado", "Jazz", "1 2 3 #4 #5 6 7", "Tercer modo de la menor melódica."), new Scale("Dórico ♭2", "Jazz", "1 b2 b3 4 5 6 b7", "Segundo modo de la menor melódica."), new Scale("Frigio dominante", "Exóticas", "1 b2 3 4 5 b6 b7", "Quinto modo de la armónica. Flamenco y Oriente."), new Scale("Escala española", "Exóticas", "1 b2 b3 3 4 5 b6 b7", "Frigio con ambas terceras. Sonido flamenco."), new Scale("Doble armónica", "Exóticas", "1 b2 3 4 5 b6 7", "Escala árabe / bizantina."), new Scale("Húngara menor", "Exóticas", "1 2 b3 #4 5 b6 7", "Menor armónica con cuarta aumentada."), new Scale("Napolitana menor", "Exóticas", "1 b2 b3 4 5 b6 7", "Menor armónica con segunda menor."), new Scale("Persa", "Exóticas", "1 b2 3 4 b5 b6 7", "Intensamente cromática y exótica."), new Scale("Hirajoshi", "Exóticas", "1 2 b3 5 b6", "Pentatónica japonesa."), new Scale("In-Sen", "Exóticas", "1 b2 4 5 b7", "Pentatónica japonesa de koto."), new Scale("Tonos enteros", "Simétricas", "1 2 3 #4 #5 b7", "Solo tonos enteros. Impresionismo, sueño."), new Scale("Disminuida T-S", "Simétricas", "1 2 b3 4 b5 #5 6 7", "Tono-semitono. Para acordes disminuidos."), new Scale("Disminuida S-T", "Simétricas", "1 b2 #2 3 #4 5 6 b7", "Semitono-tono. Para dominantes 7♭9."), new Scale("Aumentada", "Simétricas", "1 #2 3 5 #5 7", "Hexatónica simétrica de terceras menores y semitonos."), new Scale("Cromática", "Simétricas", "1 b2 2 b3 3 4 #4 5 b6 6 b7 7", "Los doce sonidos.")};
    public static final LinkedHashMap<String, Quality> Q = new LinkedHashMap<>();

    private Theory() {
    }

    static {
        q("maj", "", "Mayor", "1 3 5");
        q("m", "m", "Menor", "1 b3 5");
        q("7", "7", "Séptima dominante", "1 3 5 b7");
        q("maj7", "maj7", "Séptima mayor", "1 3 5 7");
        q("m7", "m7", "Menor séptima", "1 b3 5 b7");
        q("m7b5", "m7♭5", "Semidisminuido", "1 b3 b5 b7");
        q("dim", "°", "Disminuido", "1 b3 b5");
        q("dim7", "°7", "Disminuido séptima", "1 b3 b5 bb7");
        q("aug", "+", "Aumentado", "1 3 #5");
        q("sus2", "sus2", "Suspendido 2ª", "1 2 5");
        q("sus4", "sus4", "Suspendido 4ª", "1 4 5");
        q("6", "6", "Sexta", "1 3 5 6");
        q("m6", "m6", "Menor sexta", "1 b3 5 6");
        q("add9", "add9", "Novena añadida", "1 3 5 9");
        q("9", "9", "Novena dominante", "1 3 5 b7 9");
        q("m9", "m9", "Menor novena", "1 b3 5 b7 9");
        q("maj9", "maj9", "Novena mayor", "1 3 5 7 9");
        q("7sus4", "7sus4", "Séptima sus4", "1 4 5 b7");
        q("13", "13", "Trecena dominante", "1 3 5 b7 9 13");
        q("7b9", "7♭9", "Dominante ♭9", "1 3 5 b7 b9");
        q("7#9", "7♯9", "Dominante ♯9 (Hendrix)", "1 3 5 b7 #9");
        q("m11", "m11", "Menor oncena", "1 b3 5 b7 9 11");
        q("mMaj7", "m(maj7)", "Menor con 7ª mayor", "1 b3 5 7");
        q("5", "5", "Power chord", "1 5");
        NUMS = new String[]{"VII", "VI", "V", "IV", "III", "II", "I"};
        MODES = new Mode[]{new Mode("Jónico (mayor natural)", "Jónico", 0, 2, 4, 5, 7, 9, 11), new Mode("Dórico", "Dórico", 0, 2, 3, 5, 7, 9, 10), new Mode("Frigio", "Frigio", 0, 1, 3, 5, 7, 8, 10), new Mode("Lidio", "Lidio", 0, 2, 4, 6, 7, 9, 11), new Mode("Mixolidio", "Mixolidio", 0, 2, 4, 5, 7, 9, 10), new Mode("Eólico (menor natural)", "Eólico", 0, 2, 3, 5, 7, 8, 10), new Mode("Locrio", "Locrio", 0, 1, 3, 5, 6, 8, 10), new Mode("Menor armónica", "Armónica", 0, 2, 3, 5, 7, 8, 11), new Mode("Menor melódica", "Melódica", 0, 2, 3, 5, 7, 9, 11)};
        ORIGIN_NAMES = new String[]{"Jónico", "Dórico", "Frigio", "Lidio", "Mixolidio", "Eólico", "Locrio", "Menor armónica", "Menor melódica", "Dominante secundario", "Sustituto tritonal", "Especial / cromático"};
        SEQ = new int[]{0, 1, 2, 3, 4, 5, 6};
        CIRCLE_MAJ = new String[]{"C", "G", "D", "A", "E", "B", "F#", "Db", "Ab", "Eb", "Bb", "F"};
        CIRCLE_MIN = new String[]{"A", "E", "B", "F#", "C#", "G#", "Eb", "Bb", "F", "C", "G", "D"};
        CIRCLE_SIG = new String[]{"", "1♯", "2♯", "3♯", "4♯", "5♯", "6♯", "5♭", "4♭", "3♭", "2♭", "1♭"};
    }

    public static int mod(int i, int i2) {
        int i3 = i % i2;
        return i3 < 0 ? i3 + i2 : i3;
    }

    public static int mod12(int i) {
        return mod(i, 12);
    }

    public static int letterOf(String str) {
        char charAt = str.charAt(0);
        for (int i = 0; i < 7; i++) {
            if (LETTERS[i].charAt(0) == charAt) {
                return i;
            }
        }
        return 0;
    }

    public static int pcOf(String str) {
        int i = LETTER_PC[letterOf(str)];
        for (int i2 = 1; i2 < str.length(); i2++) {
            char charAt = str.charAt(i2);
            if (charAt == '#') {
                i++;
            } else if (charAt == 'b') {
                i--;
            }
        }
        return mod12(i);
    }

    public static String spell(int i, int i2) {
        int mod = mod(i, 7);
        int mod12 = mod12(i2 - LETTER_PC[mod]);
        if (mod12 > 6) {
            mod12 -= 12;
        }
        if (mod12 == 0) {
            return LETTERS[mod];
        }
        if (mod12 == 1) {
            return LETTERS[mod] + "#";
        }
        if (mod12 == -1) {
            return LETTERS[mod] + "b";
        }
        return (mod12 < 0 ? FLAT : SHARP)[mod12(i2)];
    }

    public static String disp(String str) {
        String valueOf;
        if (str == null || str.length() == 0) {
            return "";
        }
        int letterOf = letterOf(str);
        StringBuilder sb = new StringBuilder(latin ? LATIN[letterOf] : LETTERS[letterOf]);
        for (int i = 1; i < str.length(); i++) {
            char charAt = str.charAt(i);
            if (charAt == '#') {
                valueOf = "♯";
            } else {
                valueOf = charAt == 'b' ? "♭" : String.valueOf(charAt);
            }
            sb.append(valueOf);
        }
        return sb.toString();
    }

    public static int[] tone(String str) {
        int i = 0;
        int i2 = 0;
        while (i < str.length() && (str.charAt(i) == 'b' || str.charAt(i) == '#')) {
            i2 += str.charAt(i) == '#' ? 1 : -1;
            i++;
        }
        int parseInt = Integer.parseInt(str.substring(i));
        int i3 = (parseInt - 1) % 7;
        return new int[]{(((parseInt - 1) / 7) * 12) + MAJOR[i3] + i2, i3};
    }

    public static String intervalLabel(String str) {
        return str.replace("b", "♭").replace("#", "♯");
    }

    public static final class Scale {
        public final String cat;
        public final String desc;
        public final int[] letters;
        public final String name;
        public final int[] semis;
        public final String[] tones;

        Scale(String str, String str2, String str3, String str4) {
            this.name = str;
            this.cat = str2;
            this.desc = str4;
            this.tones = str3.split(" ");
            this.semis = new int[this.tones.length];
            this.letters = new int[this.tones.length];
            for (int i = 0; i < this.tones.length; i++) {
                int[] neVar = Theory.tone(this.tones[i]);
                this.semis[i] = Theory.mod12(neVar[0]);
                this.letters[i] = neVar[1];
            }
        }

        public boolean contains(int i) {
            for (int i2 : this.semis) {
                if (i2 == Theory.mod12(i)) {
                    return true;
                }
            }
            return false;
        }

        public int indexOf(int i) {
            for (int i2 = 0; i2 < this.semis.length; i2++) {
                if (this.semis[i2] == Theory.mod12(i)) {
                    return i2;
                }
            }
            return -1;
        }

        public String[] notes(String str) {
            String[] strArr = new String[this.semis.length];
            int letterOf = Theory.letterOf(str);
            int pcOf = Theory.pcOf(str);
            for (int i = 0; i < this.semis.length; i++) {
                strArr[i] = Theory.spell(this.letters[i] + letterOf, this.semis[i] + pcOf);
            }
            return strArr;
        }
    }

    public static final class Quality {
        public final String id;
        public final String name;
        public final String sym;
        public final String[] tones;

        Quality(String str, String str2, String str3, String str4) {
            this.id = str;
            this.sym = str2;
            this.name = str3;
            this.tones = str4.split(" ");
        }
    }

    private static void q(String str, String str2, String str3, String str4) {
        Q.put(str, new Quality(str, str2, str3, str4));
    }

    public static boolean isMinorQ(String str) {
        return str.equals("m") || str.equals("m7") || str.equals("m7b5") || str.equals("dim") || str.equals("dim7") || str.equals("m6") || str.equals("m9") || str.equals("m11") || str.equals("mMaj7");
    }

    public static String family(String str) {
        switch (str) {
            case "9":
            case "13":
            case "7b9":
            case "7#9":
            case "7sus4":
                return "7";
            case "m9":
            case "m11":
                return "m7";
            case "maj9":
                return "maj7";
            case "6":
            case "add9":
                return "maj";
            case "m6":
                return "m";
            case "sus2":
            case "sus4":
            case "5":
                return "any";
            default:
                return str;
        }
    }

    public static final class Chord {
        public String label;
        public int letterOff;
        public int origin;
        public String q;
        public int rel;

        public Chord(int i, int i2, String str, int i3) {
            this.rel = Theory.mod12(i);
            this.letterOff = Theory.mod(i2, 7);
            this.q = str;
            this.origin = i3;
        }

        public Chord copy() {
            Chord chord = new Chord(this.rel, this.letterOff, this.q, this.origin);
            chord.label = this.label;
            return chord;
        }

        public String root(String str) {
            return Theory.spell(Theory.letterOf(str) + this.letterOff, Theory.pcOf(str) + this.rel);
        }

        public int rootPc(String str) {
            return Theory.mod12(Theory.pcOf(str) + this.rel);
        }

        public String name(String str) {
            return Theory.disp(root(str)) + Theory.Q.get(this.q).sym;
        }

        public String roman() {
            return this.label != null ? this.label : Theory.roman(this.rel, this.letterOff, this.q);
        }

        public String[] notes(String str) {
            return Theory.chordNotes(root(str), this.q);
        }

        public boolean same(Chord chord) {
            return chord.rel == this.rel && chord.q.equals(this.q);
        }

        public String encode() {
            return this.rel + "," + this.letterOff + "," + this.q + "," + this.origin + "," + (this.label == null ? "" : this.label);
        }

        public static Chord decode(String str) {
            String[] split = str.split(",", -1);
            Chord chord = new Chord(Integer.parseInt(split[0]), Integer.parseInt(split[1]), split[2], Integer.parseInt(split[3]));
            if (split.length > 4 && split[4].length() > 0) {
                chord.label = split[4];
            }
            return chord;
        }
    }

    public static String[] chordNotes(String str, String str2) {
        Quality quality = Q.get(str2);
        String[] strArr = new String[quality.tones.length];
        int letterOf = letterOf(str);
        int pcOf = pcOf(str);
        for (int i = 0; i < quality.tones.length; i++) {
            int[] neVar = tone(quality.tones[i]);
            strArr[i] = spell(neVar[1] + letterOf, neVar[0] + pcOf);
        }
        return strArr;
    }

    public static int[] chordPcs(int i, String str) {
        Quality quality = Q.get(str);
        int[] iArr = new int[quality.tones.length];
        for (int i2 = 0; i2 < iArr.length; i2++) {
            iArr[i2] = mod12(tone(quality.tones[i2])[0] + i);
        }
        return iArr;
    }

    /* JADX WARN: Can't fix incorrect switch cases order, some code will duplicate */
    public static String roman(int i, int i2, String str) {
        String str2;
        char c;
        String str3;
        int mod12 = mod12(i - MAJOR[i2]);
        if (mod12 > 6) {
            mod12 -= 12;
        }
        if (mod12 == -1) {
            str2 = "♭";
        } else {
            str2 = mod12 == 1 ? "♯" : mod12 == -2 ? "♭♭" : mod12 == 2 ? "♯♯" : "";
        }
        String lowerCase = isMinorQ(str) ? RN[i2].toLowerCase() : RN[i2];
        switch (str.hashCode()) {
            case 109:
                if (str.equals("m")) {
                    c = 1;
                    break;
                }
                c = 65535;
                break;
            case 3433:
                if (str.equals("m6")) {
                    c = '\b';
                    break;
                }
                c = 65535;
                break;
            case 3434:
                if (str.equals("m7")) {
                    c = 4;
                    break;
                }
                c = 65535;
                break;
            case 3436:
                if (str.equals("m9")) {
                    c = '\t';
                    break;
                }
                c = 65535;
                break;
            case 96947:
                if (str.equals("aug")) {
                    c = 3;
                    break;
                }
                c = 65535;
                break;
            case 99464:
                if (str.equals("dim")) {
                    c = 2;
                    break;
                }
                c = 65535;
                break;
            case 106317:
                if (str.equals("m11")) {
                    c = '\n';
                    break;
                }
                c = 65535;
                break;
            case 107862:
                if (str.equals("maj")) {
                    c = 0;
                    break;
                }
                c = 65535;
                break;
            case 3083439:
                if (str.equals("dim7")) {
                    c = 6;
                    break;
                }
                c = 65535;
                break;
            case 3303165:
                if (str.equals("m7b5")) {
                    c = 5;
                    break;
                }
                c = 65535;
                break;
            case 103054254:
                if (str.equals("mMaj7")) {
                    c = 7;
                    break;
                }
                c = 65535;
                break;
            default:
                c = 65535;
                break;
        }
        switch (c) {
            case 0:
            case 1:
                str3 = "";
                break;
            case 2:
                str3 = "°";
                break;
            case 3:
                str3 = "+";
                break;
            case 4:
                str3 = "7";
                break;
            case 5:
                str3 = "ø7";
                break;
            case 6:
                str3 = "°7";
                break;
            case 7:
                str3 = "(maj7)";
                break;
            case '\b':
                str3 = "6";
                break;
            case ORIGIN_SECONDARY /* 9 */:
                str3 = "9";
                break;
            case ORIGIN_TRITONE /* 10 */:
                str3 = "11";
                break;
            default:
                str3 = Q.get(str).sym;
                break;
        }
        return str2 + lowerCase + str3;
    }

    public static Chord parseRoman(String str) {
        String str2 = null;
        int indexOf = str.indexOf(47);
        if (indexOf > 0) {
            str2 = str.substring(indexOf + 1);
            str = str.substring(0, indexOf);
        }
        Chord parseSimple = parseSimple(str);
        if (str2 != null) {
            Chord parseSimple2 = parseSimple(str2);
            String str3 = roman(parseSimple.rel, parseSimple.letterOff, parseSimple.q) + "/" + roman(parseSimple2.rel, parseSimple2.letterOff, parseSimple2.q);
            parseSimple.rel = mod12(parseSimple.rel + parseSimple2.rel);
            parseSimple.letterOff = mod(parseSimple2.letterOff + parseSimple.letterOff, 7);
            parseSimple.label = str3;
        }
        return parseSimple;
    }

    private static Chord parseSimple(String str) {
        String str2;
        int i = 0;
        int i2 = 0;
        int i3 = 0;
        while (i3 < str.length() && (str.charAt(i3) == 'b' || str.charAt(i3) == '#')) {
            i2 += str.charAt(i3) == '#' ? 1 : -1;
            i3++;
        }
        String substring = str.substring(i3);
        String upperCase = substring.toUpperCase();
        String[] strArr = NUMS;
        int length = strArr.length;
        int i4 = 0;
        while (true) {
            if (i4 >= length) {
                str2 = "I";
                break;
            }
            str2 = strArr[i4];
            if (upperCase.startsWith(str2)) {
                break;
            }
            i4++;
        }
        boolean isUpperCase = Character.isUpperCase(substring.charAt(0));
        String substring2 = substring.substring(str2.length());
        int i5 = 0;
        while (true) {
            int i6 = i;
            if (i5 >= 7) {
                return new Chord(i2 + MAJOR[i6], i6, qualityFromSuffix(substring2, isUpperCase), -1);
            }
            i = RN[i5].equals(str2) ? i5 : i6;
            i5++;
        }
    }

    static String qualityFromSuffix(String str, boolean z) {
        switch (str) {
            case "": return z ? "maj" : "m";
            case "7": return z ? "7" : "m7";
            case "maj7": return z ? "maj7" : "mMaj7";
            case "o": case "°": return "dim";
            case "o7": case "°7": return "dim7";
            case "ø7": case "ø": case "h7": return "m7b5";
            case "+": return "aug";
            case "6": return z ? "6" : "m6";
            case "9": return z ? "9" : "m9";
            case "maj9": return "maj9";
            case "11": return "m11";
            case "13": return "13";
            case "sus2": return "sus2";
            case "sus4": return "sus4";
            case "7sus4": return "7sus4";
            case "add9": return "add9";
            case "7#9": return "7#9";
            case "7b9": return "7b9";
            case "5": return "5";
            default: return z ? "maj" : "m";
        }
    }

    public static final class Mode {
        public final String name;
        public final int[] semis;
        public final String shortName;

        Mode(String str, String str2, int... iArr) {
            this.name = str;
            this.shortName = str2;
            this.semis = iArr;
        }
    }

    public static Scale modeScale(int i) {
        String str;
        int[] iArr = MODES[i].semis;
        StringBuilder sb = new StringBuilder();
        int i2 = 0;
        while (true) {
            int i3 = i2;
            if (i3 < 7) {
                int i4 = iArr[i3] - MAJOR[i3];
                if (i3 > 0) {
                    sb.append(' ');
                }
                if (i4 == -1) {
                    str = "b";
                } else {
                    str = i4 == 1 ? "#" : i4 == -2 ? "bb" : i4 == 2 ? "##" : "";
                }
                sb.append(str).append(i3 + 1);
                i2 = i3 + 1;
            } else {
                return new Scale(MODES[i].name, "Modos", sb.toString(), "");
            }
        }
    }

    public static List<Chord> harmonize(int[] iArr, int[] iArr2, boolean z, int i) {
        ArrayList arrayList = new ArrayList();
        for (int i2 = 0; i2 < 7; i2++) {
            int i3 = iArr[i2];
            arrayList.add(new Chord(i3, iArr2[i2], classify(mod12(iArr[(i2 + 2) % 7] - i3), mod12(iArr[(i2 + 4) % 7] - i3), mod12(iArr[(i2 + 6) % 7] - i3), z), i));
        }
        return arrayList;
    }

    public static List<Chord> harmonizeMode(int i, boolean z) {
        return harmonize(MODES[i].semis, SEQ, z, i);
    }

    static String classify(int i, int i2, int i3, boolean z) {
        return (i == 4 && i2 == 7) ? !z ? "maj" : i3 == 11 ? "maj7" : i3 == 10 ? "7" : "maj" : (i == 3 && i2 == 7) ? !z ? "m" : i3 == 10 ? "m7" : i3 == 11 ? "mMaj7" : "m" : (i == 3 && i2 == 6) ? !z ? "dim" : i3 == 10 ? "m7b5" : i3 == 9 ? "dim7" : "dim" : (i == 4 && i2 == 8) ? "aug" : (i == 4 && i2 == 6) ? (z && i3 == 10) ? "7" : "maj" : i == 3 ? "m" : "maj";
    }

    public static int detectOrigin(Chord chord, int i) {
        String family = family(chord.q);
        if (family.equals("any")) {
            for (int i2 : MODES[i].semis) {
                if (i2 == chord.rel) {
                    return i;
                }
            }
        } else {
            int i3 = -1;
            while (true) {
                int i4 = i3;
                if (i4 >= MODES.length) {
                    break;
                }
                int i5 = i4 < 0 ? i : i4;
                if (i4 != i) {
                    int i6 = 0;
                    while (i6 < 2) {
                        for (Chord chord2 : harmonizeMode(i5, i6 == 1)) {
                            if (chord2.rel == chord.rel && chord2.q.equals(family)) {
                                return i5;
                            }
                        }
                        i6++;
                    }
                }
                i3 = i4 + 1;
            }
        }
        if (family.equals("7")) {
            if (chord.label != null && chord.label.contains("/")) {
                return 9;
            }
            int mod12 = mod12(chord.rel - 7);
            for (int i7 : MODES[i].semis) {
                if (i7 == mod12) {
                    return 9;
                }
            }
            int mod122 = mod12(chord.rel - 1);
            for (int i8 : MODES[i].semis) {
                if (i8 == mod122) {
                    return 10;
                }
            }
        }
        return 11;
    }

    public static List<Object[]> palette(int i, boolean z) {
        boolean z2;
        ArrayList arrayList = new ArrayList();
        ArrayList arrayList2 = new ArrayList();
        List<Chord> harmonizeMode = harmonizeMode(i, z);
        arrayList2.addAll(harmonizeMode);
        arrayList.add(new Object[]{"Diatónicos · " + MODES[i].name, harmonizeMode, Integer.valueOf(i)});
        int i2 = 0;
        while (true) {
            int i3 = i2;
            if (i3 >= MODES.length) {
                break;
            }
            if (i3 != i) {
                ArrayList arrayList3 = new ArrayList();
                for (Chord chord : harmonizeMode(i3, z)) {
                    Iterator it = arrayList2.iterator();
                    while (true) {
                        if (!it.hasNext()) {
                            z2 = false;
                            break;
                        }
                        if (((Chord) it.next()).same(chord)) {
                            z2 = true;
                            break;
                        }
                    }
                    if (!z2) {
                        arrayList3.add(chord);
                        arrayList2.add(chord);
                    }
                }
                if (!arrayList3.isEmpty()) {
                    arrayList.add(new Object[]{"Prestados de " + MODES[i3].name, arrayList3, Integer.valueOf(i3)});
                }
            }
            i2 = i3 + 1;
        }
        ArrayList arrayList4 = new ArrayList();
        ArrayList arrayList5 = new ArrayList();
        int i4 = 0;
        while (true) {
            int i5 = i4;
            if (i5 < 7) {
                Chord chord2 = harmonizeMode.get(i5);
                String family = family(chord2.q);
                if (!family.equals("dim") && !family.equals("m7b5") && !family.equals("dim7") && !family.equals("aug")) {
                    String roman = roman(chord2.rel, chord2.letterOff, isMinorQ(chord2.q) ? "m" : "maj");
                    if (i5 != 0) {
                        Chord chord3 = new Chord(chord2.rel + 7, chord2.letterOff + 4, "7", 9);
                        chord3.label = "V7/" + roman;
                        arrayList4.add(chord3);
                    }
                    Chord chord4 = new Chord(chord2.rel + 1, chord2.letterOff + 1, "7", 10);
                    chord4.label = i5 == 0 ? "SubV7" : "SubV7/" + roman;
                    arrayList5.add(chord4);
                }
                i4 = i5 + 1;
            } else {
                arrayList.add(new Object[]{"Dominantes secundarios", arrayList4, 9});
                arrayList.add(new Object[]{"Sustitutos tritonales", arrayList5, 10});
                ArrayList arrayList6 = new ArrayList();
                Chord chord5 = new Chord(1, 1, "maj", 11);
                chord5.label = "N (♭II)";
                arrayList6.add(chord5);
                Chord chord6 = new Chord(6, 3, "dim7", 11);
                chord6.label = "♯iv°7";
                arrayList6.add(chord6);
                Chord chord7 = new Chord(10, 6, "7", 11);
                chord7.label = "♭VII7 back";
                arrayList6.add(chord7);
                Chord chord8 = new Chord(8, 5, "7", 11);
                chord8.label = "♭VI7 (+6)";
                arrayList6.add(chord8);
                arrayList6.add(new Chord(5, 3, "m6", 11));
                arrayList6.add(new Chord(0, 0, "aug", 11));
                Chord chord9 = new Chord(0, 0, "maj", 11);
                chord9.label = "I (picardía)";
                arrayList6.add(chord9);
                arrayList6.add(new Chord(11, 6, "dim7", 11));
                arrayList.add(new Object[]{"Especiales y cromáticos", arrayList6, 11});
                return arrayList;
            }
        }
    }

    public static Scale scaleForMode(int i) {
        String[] strArr = {"Mayor", "Dórico", "Frigio", "Lidio", "Mixolidio", "Menor natural", "Locrio", "Menor armónica", "Menor melódica"};
        for (Scale scale : SCALES) {
            if (scale.name.equals(strArr[Math.max(0, Math.min(8, i))])) {
                return scale;
            }
        }
        return SCALES[0];
    }

    public static int scaleIndex(Scale scale) {
        int i = 0;
        while (i < SCALES.length) {
            if (SCALES[i] != scale && !SCALES[i].name.equals(scale.name)) {
                i++;
            } else {
                return i;
            }
        }
        return 0;
    }

    public static int[] diatonicMap(Scale scale) {
        int[] iArr = {-1, -1, -1, -1, -1, -1, -1};
        boolean[] zArr = new boolean[7];
        for (int i = 0; i < scale.semis.length; i++) {
            int i2 = scale.letters[i];
            boolean z = (scale.tones[i].startsWith("b") || scale.tones[i].startsWith("#")) ? false : true;
            if (iArr[i2] < 0 || (z && !zArr[i2])) {
                iArr[i2] = scale.semis[i];
                zArr[i2] = z;
            }
        }
        for (int i3 = 0; i3 < 7; i3++) {
            if (iArr[i3] < 0) {
                int i4 = MAJOR[i3];
                int i5 = scale.semis[0];
                int i6 = 99;
                for (int i7 : scale.semis) {
                    int abs = Math.abs(i7 - i4);
                    if (abs < i6 || (abs == i6 && i7 < i5)) {
                        i6 = abs;
                        i5 = i7;
                    }
                }
                iArr[i3] = i5;
            }
        }
        return iArr;
    }

    public static int melRoot(int i) {
        int mod12 = mod12(i) + 60;
        return mod12 > 66 ? mod12 - 12 : mod12;
    }

    public static boolean isDegreeToken(char c) {
        return c >= 1024 && c < 1199;
    }

    public static char encodeDegree(int i, int i2, int i3) {
        return (char) (((((Math.max(-1, Math.min(3, i2)) + 1) * 7) + i) * 5) + 1024 + Math.max(-2, Math.min(2, i3)) + 2);
    }

    public static char degreeToken(int i, int i2, Scale scale) {
        int[] diatonicMap = diatonicMap(scale);
        int mod12 = mod12(i - melRoot(i2));
        int i3 = 99;
        int i4 = 0;
        int i5 = 0;
        while (i4 < 7) {
            int i6 = mod12 - diatonicMap[i4];
            if (i6 > 6) {
                i6 -= 12;
            }
            if (i6 < -6) {
                i6 += 12;
            }
            if (Math.abs(i6) < Math.abs(i3) || (Math.abs(i6) == Math.abs(i3) && i6 < i3)) {
                i5 = i4;
            } else {
                i6 = i3;
            }
            i4++;
            i3 = i6;
        }
        return encodeDegree(i5, 0 /* r5 */, i3);
    }

    public static char writtenToken(int i, int i2, int i3, Scale scale) {
        int i4 = (i - 1) % 7;
        return encodeDegree(i4, ((i - 1) / 7) + i3, (MAJOR[i4] + i2) - diatonicMap(scale)[i4]);
    }

    public static char shiftDegree(char c, int i) {
        if (isDegreeToken(c) && i != 0) {
            int i2 = c - 1024;
            int i3 = ((i2 / 5) % 7) + i;
            return encodeDegree(((i3 % 7) + 7) % 7, (((i2 / 5) / 7) - 1) + ((int) Math.floor(i3 / 7.0d)), (i2 % 5) - 2);
        }
        return c;
    }

    public static int degreeTokenMidi(char c, int i, int[] iArr) {
        int i2 = c - 1024;
        return ((((i2 / 5) / 7) - 1) * 12) + ((i2 % 5) - 2) + iArr[(i2 / 5) % 7] + melRoot(i);
    }

    public static String signatureNotes(int i) {
        int i2 = 0;
        String[] strArr = {"F#", "C#", "G#", "D#", "A#", "E#"};
        String[] strArr2 = {"Bb", "Eb", "Ab", "Db", "Gb", "Cb"};
        StringBuilder sb = new StringBuilder();
        if (i == 0) {
            return "Sin alteraciones";
        }
        if (i > 6) {
            while (true) {
                int i3 = i2;
                if (i3 >= 12 - i) {
                    break;
                }
                sb.append(i3 > 0 ? "  " : "").append(disp(strArr2[i3]));
                i2 = i3 + 1;
            }
        } else {
            int i4 = 0;
            while (i4 < i) {
                sb.append(i4 > 0 ? "  " : "").append(disp(strArr[i4]));
                i4++;
            }
        }
        return sb.toString();
    }
}
