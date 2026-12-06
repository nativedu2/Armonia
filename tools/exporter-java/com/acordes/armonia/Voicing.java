package com.acordes.armonia;

import com.acordes.armonia.Theory;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;

/* loaded from: classes.dex */
public final class Voicing {
    static final String CAGED = "CAGED";
    static final int[] CAGED_PC;
    static final HashMap<String, int[]> CT;
    static final int X = -100;
    public static int capo;
    public static boolean noBarre;
    public static final int[] STD = {40, 45, 50, 55, 59, 64};
    static final HashMap<String, int[]> E = new HashMap<>();
    static final HashMap<String, int[]> A = new HashMap<>();
    static final HashMap<String, int[]> D = new HashMap<>();
    static final HashMap<String, int[]> OPEN = new HashMap<>();

    private Voicing() {
    }

    static {
        e("maj", 0, 2, 2, 1, 0, 0);
        e("m", 0, 2, 2, 0, 0, 0);
        e("7", 0, 2, 0, 1, 0, 0);
        e("maj7", 0, X, 1, 1, 0, X);
        e("m7", 0, 2, 0, 0, 0, 0);
        e("m7b5", 0, X, 0, 0, -1, X);
        e("dim", 0, 1, 2, 0, X, X);
        e("dim7", 0, X, -1, 0, -1, X);
        e("aug", 0, X, 2, 1, 1, X);
        e("sus4", 0, 2, 2, 2, 0, 0);
        e("6", 0, X, -1, 1, 0, X);
        e("m6", 0, X, -1, 0, 0, X);
        e("add9", 0, 2, 2, 1, 0, 2);
        e("9", 0, X, 0, 1, 0, 2);
        e("7sus4", 0, 2, 0, 2, 0, 0);
        e("13", 0, X, 0, 1, 2, X);
        e("7b9", 0, X, 0, 1, 0, 1);
        e("mMaj7", 0, 2, 1, 0, 0, 0);
        e("5", 0, 2, 2, X, X, X);
        a("maj", X, 0, 2, 2, 2, 0);
        a("m", X, 0, 2, 2, 1, 0);
        a("7", X, 0, 2, 0, 2, 0);
        a("maj7", X, 0, 2, 1, 2, 0);
        a("m7", X, 0, 2, 0, 1, 0);
        a("m7b5", X, 0, 1, 0, 1, X);
        a("dim", X, 0, 1, 2, 1, X);
        a("dim7", X, 0, 1, -1, 1, X);
        a("aug", X, 0, 3, 2, 2, X);
        a("sus2", X, 0, 2, 2, 0, 0);
        a("sus4", X, 0, 2, 2, 3, 0);
        a("6", X, 0, 2, 2, 2, 2);
        a("m6", X, 0, 2, 2, 1, 2);
        a("add9", X, 0, 2, 4, 2, 0);
        a("9", X, 0, -1, 0, 0, 0);
        a("m9", X, 0, -2, 0, 0, X);
        a("maj9", X, 0, -1, 1, 0, X);
        a("7sus4", X, 0, 2, 0, 3, 0);
        a("13", X, 0, -1, 0, 2, 2);
        a("7b9", X, 0, -1, 0, -1, X);
        a("7#9", X, 0, -1, 0, 1, X);
        a("m11", X, 0, 0, 0, 1, 0);
        a("mMaj7", X, 0, 2, 1, 1, 0);
        a("5", X, 0, 2, 2, X, X);
        d("maj", X, X, 0, 2, 3, 2);
        d("m", X, X, 0, 2, 3, 1);
        d("7", X, X, 0, 2, 1, 2);
        d("maj7", X, X, 0, 2, 2, 2);
        d("m7", X, X, 0, 2, 1, 1);
        d("m7b5", X, X, 0, 1, 1, 1);
        d("dim7", X, X, 0, 1, 0, 1);
        d("sus2", X, X, 0, 2, 3, 0);
        d("sus4", X, X, 0, 2, 3, 3);
        d("6", X, X, 0, 2, 0, 2);
        d("m6", X, X, 0, 2, 0, 1);
        d("aug", X, X, 0, 3, 3, 2);
        o(0, "maj", -1, 3, 2, 0, 1, 0);
        o(0, "maj7", -1, 3, 2, 0, 0, 0);
        o(0, "7", -1, 3, 2, 3, 1, 0);
        o(0, "add9", -1, 3, 2, 0, 3, 0);
        o(2, "maj", -1, -1, 0, 2, 3, 2);
        o(2, "m", -1, -1, 0, 2, 3, 1);
        o(2, "7", -1, -1, 0, 2, 1, 2);
        o(2, "maj7", -1, -1, 0, 2, 2, 2);
        o(2, "m7", -1, -1, 0, 2, 1, 1);
        o(2, "sus4", -1, -1, 0, 2, 3, 3);
        o(2, "sus2", -1, -1, 0, 2, 3, 0);
        o(4, "maj", 0, 2, 2, 1, 0, 0);
        o(4, "m", 0, 2, 2, 0, 0, 0);
        o(4, "7", 0, 2, 0, 1, 0, 0);
        o(4, "m7", 0, 2, 0, 0, 0, 0);
        o(4, "maj7", 0, 2, 1, 1, 0, 0);
        o(4, "sus4", 0, 2, 2, 2, 0, 0);
        o(4, "5", 0, 2, 2, -1, -1, -1);
        o(5, "maj7", -1, -1, 3, 2, 1, 0);
        o(7, "maj", 3, 2, 0, 0, 0, 3);
        o(7, "7", 3, 2, 0, 0, 0, 1);
        o(7, "maj7", 3, 2, 0, 0, 0, 2);
        o(9, "maj", -1, 0, 2, 2, 2, 0);
        o(9, "m", -1, 0, 2, 2, 1, 0);
        o(9, "7", -1, 0, 2, 0, 2, 0);
        o(9, "m7", -1, 0, 2, 0, 1, 0);
        o(9, "maj7", -1, 0, 2, 1, 2, 0);
        o(9, "sus2", -1, 0, 2, 2, 0, 0);
        o(9, "sus4", -1, 0, 2, 2, 3, 0);
        o(9, "5", -1, 0, 2, 2, -1, -1);
        o(11, "7", -1, 2, 1, 2, 0, 2);
        capo = 0;
        noBarre = false;
        CAGED_PC = new int[]{0, 9, 7, 4, 2};
        CT = new HashMap<>();
        ct('C', "maj", -1, 3, 2, 0, 1, 0);
        ct('C', "m", -1, 3, 1, 0, 1, -1);
        ct('C', "7", -1, 3, 2, 3, 1, 0);
        ct('C', "m7", -1, 3, 1, 3, 1, -1);
        ct('C', "maj7", -1, 3, 2, 0, 0, 0);
        ct('A', "maj", -1, 0, 2, 2, 2, 0);
        ct('A', "m", -1, 0, 2, 2, 1, 0);
        ct('A', "7", -1, 0, 2, 0, 2, 0);
        ct('A', "m7", -1, 0, 2, 0, 1, 0);
        ct('A', "maj7", -1, 0, 2, 1, 2, 0);
        ct('G', "maj", 3, 2, 0, 0, 0, 3);
        ct('G', "m", 3, 1, 0, 0, 3, 3);
        ct('G', "7", 3, 2, 0, 0, 0, 1);
        ct('G', "m7", 3, 1, 0, 0, 3, 1);
        ct('G', "maj7", 3, 2, 0, 0, 0, 2);
        ct('E', "maj", 0, 2, 2, 1, 0, 0);
        ct('E', "m", 0, 2, 2, 0, 0, 0);
        ct('E', "7", 0, 2, 0, 1, 0, 0);
        ct('E', "m7", 0, 2, 0, 0, 0, 0);
        ct('E', "maj7", 0, 2, 1, 1, 0, 0);
        ct('D', "maj", -1, -1, 0, 2, 3, 2);
        ct('D', "m", -1, -1, 0, 2, 3, 1);
        ct('D', "7", -1, -1, 0, 2, 1, 2);
        ct('D', "m7", -1, -1, 0, 2, 1, 1);
        ct('D', "maj7", -1, -1, 0, 2, 2, 2);
    }

    static void e(String str, int... iArr) {
        E.put(str, iArr);
    }

    static void a(String str, int... iArr) {
        A.put(str, iArr);
    }

    static void d(String str, int... iArr) {
        D.put(str, iArr);
    }

    static void o(int i, String str, int... iArr) {
        OPEN.put(i + ":" + str, iArr);
    }

    static int[] withCapo(int[] iArr) {
        int[] iArr2 = new int[6];
        for (int i = 0; i < 6; i++) {
            iArr2[i] = iArr[i] < 0 ? -1 : iArr[i] + capo;
        }
        return iArr2;
    }

    public static String shapeName(int i, String str) {
        Theory.Quality quality = Theory.Q.get(str);
        return Theory.disp(Theory.FLAT[Theory.mod12(i - capo)]) + (quality != null ? quality.sym : "");
    }

    public static List<int[]> forChord(int i, String str) {
        if (capo > 0) {
            i = Theory.mod12(i - capo);
        }
        List<int[]> forChordRaw = forChordRaw(i, str);
        if (noBarre) {
            forChordRaw = withoutBarre(i, str, forChordRaw);
        }
        if (capo > 0) {
            ArrayList arrayList = new ArrayList();
            Iterator<int[]> it = forChordRaw.iterator();
            while (it.hasNext()) {
                arrayList.add(withCapo(it.next()));
            }
            return arrayList;
        }
        return forChordRaw;
    }

    public static boolean hasBarre(int[] iArr) {
        int i = 99;
        for (int i2 : iArr) {
            if (i2 > 0) {
                i = Math.min(i, i2);
            }
        }
        if (i == 99) {
            return false;
        }
        int i3 = 0;
        for (int i4 : iArr) {
            if (i4 == i) {
                i3++;
            }
        }
        int i5 = 0;
        for (int i6 : iArr) {
            if (i6 > 0) {
                i5++;
            }
        }
        return (i3 >= 2 && i5 > 3) || i3 >= 3;
    }

    static List<int[]> withoutBarre(int i, String str, List<int[]> list) {
        boolean z;
        ArrayList arrayList = new ArrayList();
        for (int[] iArr : list) {
            if (!hasBarre(iArr)) {
                arrayList.add(iArr);
            }
        }
        for (int[] iArr2 : searchNoBarre(i, str)) {
            boolean z2 = false;
            Iterator it = arrayList.iterator();
            while (true) {
                z = z2;
                if (!it.hasNext()) {
                    break;
                }
                z2 = Arrays.equals((int[]) it.next(), iArr2) ? true : z;
            }
            if (!z) {
                arrayList.add(iArr2);
            }
        }
        if (!arrayList.isEmpty()) {
            Collections.sort(arrayList, new Comparator<int[]>() { // from class: com.acordes.armonia.Voicing.1
                @Override // java.util.Comparator
                public int compare(int[] iArr3, int[] iArr4) {
                    int i2 = Voicing.OPEN.containsValue(iArr3) ? -1 : 0;
                    int i3 = Voicing.OPEN.containsValue(iArr4) ? -1 : 0;
                    return i2 != i3 ? i2 - i3 : Voicing.maxFret(iArr3) - Voicing.maxFret(iArr4);
                }
            });
            return arrayList;
        }
        return list;
    }

    static int maxFret(int[] iArr) {
        int length = iArr.length;
        int i = 0;
        int i2 = 0;
        while (i < length) {
            int max = Math.max(i2, iArr[i]);
            i++;
            i2 = max;
        }
        return i2;
    }

    static List<int[]> searchNoBarre(int i, String str) {
        int[] iArr;
        Theory.Quality quality = Theory.Q.get(str);
        if (quality == null) {
            quality = Theory.Q.get("maj");
        }
        HashSet hashSet = new HashSet();
        HashSet hashSet2 = new HashSet();
        String[] strArr = quality.tones;
        for (String str2 : strArr) {
            int[] neVar = Theory.tone(str2);
            int mod12 = Theory.mod12(neVar[0]);
            hashSet.add(Integer.valueOf(mod12));
            if (neVar[1] == 2 || neVar[1] == 6 || (neVar[1] == 3 && str.contains("sus"))) {
                hashSet2.add(Integer.valueOf(mod12));
            }
        }
        hashSet2.add(0);
        ArrayList arrayList = new ArrayList();
        for (int[] iArr2 : new int[][]{new int[]{1, 2, 3, 4, 5}, new int[]{2, 3, 4, 5}, new int[]{1, 2, 3, 4}, new int[]{3, 4, 5}}) {
            iArr = null;
            for (int i2 = 0; i2 <= 10 && iArr == null; i2++) {
                int[] iArr3 = new int[6];
                Arrays.fill(iArr3, -1);
                iArr = searchSet(iArr2, 0, i2, iArr3, i, hashSet, hashSet2);
            }
            if (iArr != null) {
                arrayList.add(iArr);
            }
        }
        return arrayList;
    }

    private static int[] searchSet(int[] iArr, int i, int i2, int[] iArr2, int i3, HashSet<Integer> hashSet, HashSet<Integer> hashSet2) {
        if (i == iArr.length) {
            if (Theory.mod12((STD[iArr[0]] + iArr2[iArr[0]]) - i3) != 0) {
                return null;
            }
            HashSet hashSet3 = new HashSet();
            int i4 = 0;
            for (int i5 : iArr) {
                hashSet3.add(Integer.valueOf(Theory.mod12((STD[i5] + iArr2[i5]) - i3)));
                if (iArr2[i5] > 0) {
                    i4++;
                }
            }
            if (!hashSet3.containsAll(hashSet2) || i4 > 4 || hasBarre(iArr2)) {
                return null;
            }
            return (int[]) iArr2.clone();
        }
        int i6 = iArr[i];
        int i7 = 0;
        while (true) {
            int i8 = i7;
            if (i8 <= i2 + 3) {
                if ((i8 <= 0 || i8 >= i2) && hashSet.contains(Integer.valueOf(Theory.mod12((STD[i6] + i8) - i3)))) {
                    iArr2[i6] = i8;
                    int[] searchSet = searchSet(iArr, i + 1, i2, iArr2, i3, hashSet, hashSet2);
                    if (searchSet == null) {
                        iArr2[i6] = -1;
                    } else {
                        return searchSet;
                    }
                }
                i7 = i8 + 1;
            } else {
                return null;
            }
        }
    }

    static List<int[]> forChordRaw(int i, String str) {
        boolean z;
        ArrayList arrayList = new ArrayList();
        int[] iArr = OPEN.get(i + ":" + str);
        if (iArr != null) {
            arrayList.add(iArr);
        }
        ArrayList arrayList2 = new ArrayList();
        for (Object[] objArr : new Object[][]{new Object[]{E, 0}, new Object[]{A, 1}, new Object[]{D, 2}}) {
            HashMap hashMap = (HashMap) objArr[0];
            int intValue = ((Integer) objArr[1]).intValue();
            int[] iArr2 = (int[]) hashMap.get(str);
            if (iArr2 != null) {
                int mod12 = Theory.mod12(i - STD[intValue]);
                int i2 = 99;
                int i3 = -99;
                for (int i4 : iArr2) {
                    if (i4 != X) {
                        i2 = Math.min(i2, i4);
                        i3 = Math.max(i3, i4);
                    }
                }
                if (mod12 + i2 < 0) {
                    mod12 += 12;
                }
                int i5 = (i3 + mod12 <= 15 || (mod12 + (-12)) + i2 < 0) ? mod12 : mod12 - 12;
                int[] iArr3 = new int[6];
                int i6 = 0;
                while (true) {
                    int i7 = i6;
                    if (i7 >= 6) {
                        break;
                    }
                    iArr3[i7] = iArr2[i7] == X ? -1 : iArr2[i7] + i5;
                    i6 = i7 + 1;
                }
                boolean z2 = false;
                Iterator it = arrayList.iterator();
                while (true) {
                    z = z2;
                    if (!it.hasNext()) {
                        break;
                    }
                    z2 = Arrays.equals((int[]) it.next(), iArr3) ? true : z;
                }
                Iterator it2 = arrayList2.iterator();
                while (it2.hasNext()) {
                    if (Arrays.equals((int[]) it2.next(), iArr3)) {
                        z = true;
                    }
                }
                if (!z) {
                    arrayList2.add(iArr3);
                }
            }
        }
        Collections.sort(arrayList2, new Comparator<int[]>() { // from class: com.acordes.armonia.Voicing.2
            @Override // java.util.Comparator
            public int compare(int[] iArr4, int[] iArr5) {
                return Voicing.lowFret(iArr4) - Voicing.lowFret(iArr5);
            }
        });
        arrayList.addAll(arrayList2);
        if (!arrayList.isEmpty()) {
            return arrayList;
        }
        String family = Theory.family(str);
        return (family.equals(str) || family.equals("any")) ? forChordRaw(i, "maj") : forChordRaw(i, family);
    }

    public static final class Caged {
        public final boolean exact;
        public final int[] frets;
        public final char shape;

        Caged(char c, int[] iArr, boolean z) {
            this.shape = c;
            this.frets = iArr;
            this.exact = z;
        }

        public int position() {
            return Voicing.lowFret(this.frets);
        }
    }

    static void ct(char c, String str, int... iArr) {
        CT.put(c + ":" + str, iArr);
    }

    static String cagedQuality(String str) {
        if (!CT.containsKey("C:" + str)) {
            String family = Theory.family(str);
            return CT.containsKey(new StringBuilder().append("C:").append(family).toString()) ? family : (!str.startsWith("m") || str.startsWith("maj")) ? "maj" : "m";
        }
        return str;
    }

    public static List<Caged> caged(int i, String str) {
        if (capo <= 0) {
            return cagedRaw(i, str);
        }
        ArrayList arrayList = new ArrayList();
        for (Caged caged : cagedRaw(Theory.mod12(i - capo), str)) {
            arrayList.add(new Caged(caged.shape, withCapo(caged.frets), caged.exact));
        }
        return arrayList;
    }

    static List<Caged> cagedRaw(int i, String str) {
        String cagedQuality = cagedQuality(str);
        ArrayList arrayList = new ArrayList();
        for (int i2 = 0; i2 < 5; i2++) {
            char charAt = CAGED.charAt(i2);
            int[] iArr = CT.get(charAt + ":" + cagedQuality);
            int mod12 = Theory.mod12(i - CAGED_PC[i2]);
            int i3 = 0;
            for (int i4 : iArr) {
                if (i4 >= 0) {
                    i3 = Math.max(i3, i4 + mod12);
                }
            }
            int i5 = i3 > 15 ? mod12 - 12 : mod12;
            int[] iArr2 = new int[6];
            boolean z = true;
            int i6 = 0;
            while (i6 < 6) {
                iArr2[i6] = iArr[i6] < 0 ? -1 : iArr[i6] + i5;
                boolean z2 = (iArr[i6] < 0 || iArr2[i6] >= 0) ? z : false;
                i6++;
                z = z2;
            }
            if (!z) {
                for (int i7 = 0; i7 < 6; i7++) {
                    if (iArr[i7] >= 0) {
                        iArr2[i7] = iArr2[i7] + 12;
                    }
                }
            }
            arrayList.add(new Caged(charAt, iArr2, cagedQuality.equals(str)));
        }
        Collections.sort(arrayList, new Comparator<Caged>() { // from class: com.acordes.armonia.Voicing.3
            @Override // java.util.Comparator
            public int compare(Caged caged, Caged caged2) {
                return caged.position() - caged2.position();
            }
        });
        return arrayList;
    }

    static int lowFret(int[] iArr) {
        int i = 99;
        for (int i2 : iArr) {
            if (i2 > 0) {
                i = Math.min(i, i2);
            }
        }
        if (i == 99) {
            return 0;
        }
        return i;
    }

    public static int[] midis(int[] iArr) {
        int i;
        int i2 = 0;
        for (int i3 : iArr) {
            if (i3 >= 0) {
                i2++;
            }
        }
        int[] iArr2 = new int[i2];
        int i4 = 0;
        int i5 = 0;
        while (i4 < 6) {
            if (iArr[i4] >= 0) {
                i = i5 + 1;
                iArr2[i5] = STD[i4] + iArr[i4];
            } else {
                i = i5;
            }
            i4++;
            i5 = i;
        }
        return iArr2;
    }
}
