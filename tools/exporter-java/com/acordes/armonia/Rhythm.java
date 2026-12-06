package com.acordes.armonia;

import android.content.Context;
import android.content.SharedPreferences;
import com.acordes.armonia.ProgressionDB;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;

/* loaded from: classes.dex */
public final class Rhythm {
    public static final List<Rhythm> USER;
    private static final HashMap<Rhythm, List<Rhythm>> VARS;
    public String art;
    public final String bass;
    public final int beats;
    public final String gtr;
    public final String hat;
    public final String kick;
    public String mel;
    public final String name;
    public final String snare;
    public final int steps;
    public final float swing;
    public boolean user = false;
    static final Rhythm SIMPLE = r("Redonda (1 por compás)", 4, 8, 0.0f, "D-------", "R-------", "", "", "");
    static final Rhythm NEGRAS = r("Negras", 4, 8, 0.0f, "D-d-D-d-", "R---5---", "K---K---", "--s---s-", "h-h-h-h-");
    static final Rhythm ARPEGIO = r("Arpegio", 4, 8, 0.0f, "13456543", "R-------", "", "", "");
    static final Rhythm POP = r("Pop rasgueo", 4, 8, 0.0f, "D-DU-UDU", "R--R5-R-", "K---K-k-", "--S---S-", "hhhhhhhh");
    static final Rhythm POP_ARP = r("Balada arpegiada", 4, 8, 0.0f, "13456543", "R---5---", "K---k---", "--s---s-", "h-h-h-h-");
    static final Rhythm POP_DANCE = r("Dance (4 al suelo)", 4, 8, 0.0f, "-D-D-D-D", "-R-R-R-R", "K-K-K-K-", "--S---S-", "-H-H-H-H");
    static final Rhythm POP_SYNC = r("Pop sincopado", 4, 16, 0.0f, "D--D--D-D-U-D-U-", "R-----R---5-----", "K-----K---K-----", "----S-------S---", "h-h-h-h-h-h-h-h-");
    static final Rhythm POP_ACU = r("Acústico (sin batería)", 4, 8, 0.0f, "D-DU-UDU", "", "", "", "");
    static final Rhythm ROCK8 = r("Corcheas palm-mute", 4, 8, 0.0f, "PPPPPPPP", "RRRRRRRR", "K---K-K-", "--S---S-", "HHHHHHHH");
    static final Rhythm ROCK_OPEN = r("Rock abierto", 4, 8, 0.0f, "D-DUD-DU", "R-R-R-R-", "K---K-K-", "--S---S-", "HhHhHhHh");
    static final Rhythm ROCK_SHUF = r("Rock and roll (boogie)", 4, 12, 0.0f, "V-VW-WV-VW-W", "R-RR-R5-5R-R", "K-----K-----", "---S-----S--", "H-hH-hH-hH-h");
    static final Rhythm ROCK_HALF = r("Medio tiempo", 4, 8, 0.0f, "D---D-DU", "R---R-5-", "K--K-K--", "----S---", "H-H-H-H-");
    static final Rhythm GR_VERSE = r("Estrofa palm-mute", 4, 8, 0.0f, "P-P-PPP-", "R-R-RRR-", "K-K--K--", "--S---S-", "h-h-h-h-");
    static final Rhythm GR_CHORUS = r("Estribillo a tope", 4, 8, 0.0f, "D-DD-DDU", "RRRRRRRR", "K-K--KK-", "--S---S-", "HHHHHHHH");
    static final Rhythm GR_SLUDGE = r("Sludge (medio tiempo)", 4, 8, 0.0f, "D---P-P-", "R---R-R-", "K---K-K-", "----S---", "H-H-H-H-");
    static final Rhythm GR_ACU = r("Unplugged", 4, 8, 0.0f, "D-DU-UDU", "R---5---", "K-------", "----s---", "h-h-h-h-");
    static final Rhythm GR_SOFTLOUD = r("Suave → fuerte", 4, 16, 0.0f, "1-3-4-3-D-D-DUDU", "R-------R-R-RRRR", "K-------K-K-K-KK", "------------S-S-", "h-h-h-h-HHHHHHHH");
    static final Rhythm BL_SHUF = r("Shuffle boogie", 4, 12, 0.0f, "V-VW-WV-VW-W", "R-R5-58-85-5", "K-----K-----", "---S-----S--", "H-hH-hH-hH-h");
    static final Rhythm BL_SLOW = r("Blues lento 12/8", 4, 12, 0.0f, "D-uD-uD-uD-u", "R--5--8--5--", "K-----K-----", "---S-----S--", "hhhhhhhhhhhh");
    static final Rhythm BL_SWING = r("Rasgueo con swing", 4, 8, 0.3f, "D-DUD-DU", "R-3-5-6-", "K---K---", "--S---S-", "H-hHH-hH");
    static final Rhythm BL_TEXAS = r("Shuffle Texas", 4, 12, 0.0f, "D-uD-uD-uD-u", "R-35-68-65-3", "K--k--K--k--", "---S-----S--", "H-hH-hH-hH-h");
    static final Rhythm JZ_SWING = r("Swing con walking", 4, 8, 0.33f, "S-S-S-S-", "L-L-L-L-", "k-k-k-k-", "--------", "H-HhH-Hh");
    static final Rhythm JZ_COMP = r("Comping charleston", 4, 8, 0.33f, "S--S----", "L-L-L-L-", "k-------", "-----s--", "H-HhH-Hh");
    static final Rhythm JZ_BALLAD = r("Balada (escobillas)", 4, 8, 0.25f, "D-------", "R---5---", "k-------", "s-s-s-s-", "--h---h-");
    static final Rhythm JZ_WALTZ = r("Jazz waltz", 3, 6, 0.3f, "--S-S-", "L-L-L-", "k-----", "------", "H-HhHh");
    static final Rhythm JZ_LATIN = r("Latin jazz", 4, 16, 0.0f, "S--S--S---S--S--", "R--5----R--5----", "k-----k-k-----k-", "--s--s----s--s--", "hhhhhhhhhhhhhhhh");
    static final Rhythm BOSSA = r("Bossa nova", 4, 16, 0.0f, "S--S--S---S--S--", "R-----5-R-----5-", "k-----k-k-----k-", "--s--s----s--s--", "hhhhhhhhhhhhhhhh");
    static final Rhythm SAMBA = r("Samba", 4, 16, 0.0f, "S-SS-S-SS-S-S-SS", "R--5R--5R--5R--5", "K--kK--kK--kK--k", "s-s-s-s-s-s-s-s-", "hHhHhHhHhHhHhHhH");
    static final Rhythm BOSSA_ARP = r("Bossa arpegiada", 4, 8, 0.0f, "1-4-25-4", "R---5---", "k-------", "--s--s--", "hhhhhhhh");
    static final Rhythm FL_RUMBA = r("Rumba flamenca", 4, 8, 0.0f, "D-XUD-XU", "R---5---", "K--K-K--", "--S---S-", "hhhhhhhh");
    static final Rhythm FL_BULERIA = r("Compás de 12 (bulería)", 12, 12, 0.0f, "ddDddDdDdDdD", "R-----------", "", "--S--S-S-S-S", "hhhhhhhhhhhh");
    static final Rhythm FL_TANGOS = r("Tangos", 4, 8, 0.0f, "D-XUX-DU", "R-------", "K-------", "--S-S-S-", "hhhhhhhh");
    static final Rhythm FL_SEVILLANAS = r("Sevillanas (3/4)", 3, 6, 0.0f, "D-dUdU", "R-----", "K-----", "--S-S-", "hhhhhh");
    static final Rhythm FL_SOLEA = r("Soleá lenta", 12, 12, 0.0f, "d-Dd-Dd-Dd-D", "R-----------", "", "--S--S-S-S-S", "h-h-h-h-h-h-");
    static final Rhythm FL_ALZAPUA = r("Alzapúa", 4, 12, 0.0f, "1DU1DU1DU1DU", "R-----------", "", "---S-----S--", "");
    static final Rhythm RG_ONEDROP = r("One drop", 4, 8, 0.0f, "--S---S-", "R--R-5--", "----K---", "----s---", "h-h-h-h-");
    static final Rhythm RG_ROCKERS = r("Rockers", 4, 8, 0.0f, "--S---S-", "R-R--5-5", "K-K-K-K-", "--s---s-", "-h-h-h-h");
    static final Rhythm RG_SKANK = r("Skank doble", 4, 16, 0.0f, "----S-S-----S-S-", "R-----5-R---5---", "--------K-------", "--------s-------", "h-h-h-h-h-h-h-h-");
    static final Rhythm SKA = r("Ska", 4, 8, 0.0f, "-S-S-S-S", "R-3-5-3-", "K---K---", "--S---S-", "HHHHHHHH");
    static final Rhythm FUNK16 = r("Funk 16 (chop)", 4, 16, 0.0f, "S-XSX-SXX-SXS-XS", "R--R---8-R--5--8", "K--K---K-K--K---", "----S-------S---", "HhHhHhHhHhHhHhHh");
    static final Rhythm FUNK_SCRATCH = r("Funk rasgueo apagado", 4, 16, 0.0f, "DXUXDXUXDXUXDXUX", "R------R--5-R---", "K-----K---K-----", "----S-------S---", "hhhhhhhhhhhhhhhh");
    static final Rhythm DISCO = r("Disco", 4, 8, 0.0f, "-S-S-S-S", "R8R8R8R8", "K-K-K-K-", "--S---S-", "-H-H-H-H");
    static final Rhythm SOUL = r("Soul backbeat", 4, 8, 0.0f, "--S---S-", "R-5-8-5-", "K--K-K--", "--S---S-", "hhhhhhhh");
    static final Rhythm MOTOWN = r("Motown", 4, 8, 0.0f, "S-S-S-S-", "R-R5-5R-", "K-K-K-K-", "S-S-S-S-", "hhhhhhhh");
    static final Rhythm SLOWJAM = r("Slow jam", 4, 16, 0.2f, "1-3-4-5-6-5-4-3-", "R-------5-------", "K------k--K-----", "----S-------S---", "h-h-h-h-h-h-hhh-");
    static final Rhythm NEOSOUL = r("Neo-soul (swing)", 4, 16, 0.22f, "D--u--D---u-D---", "R-----R---5---A-", "K-----K---K-----", "----S-------S---", "h-hhh-hhh-hhh-hh");
    static final Rhythm GOSPEL = r("Gospel 12/8", 4, 12, 0.0f, "D-uD-uD-uD-u", "R--5--8--5--", "K-----K-----", "---S-----S--", "h-hh-hh-hh-h");
    static final Rhythm BOOMCHICK = r("Boom-chicka", 4, 8, 0.0f, "--DU--DU", "R---5---", "K---K---", "--S---S-", "hhhhhhhh");
    static final Rhythm TRAIN = r("Train beat", 4, 8, 0.0f, "DUDUDUDU", "R-5-R-5-", "K---K---", "sSsSsSsS", "");
    static final Rhythm TRAVIS = r("Fingerpicking Travis", 4, 8, 0.0f, "15361536", "", "", "", "");
    static final Rhythm BLUEGRASS = r("Bluegrass", 4, 8, 0.0f, "--S---S-", "R---5---", "", "", "");
    static final Rhythm FOLK = r("Rasgueo folk", 4, 8, 0.0f, "D-DU-UDU", "R---5---", "", "", "");
    static final Rhythm JIG = r("Jiga 6/8", 2, 6, 0.0f, "DudDud", "R--5--", "K--k--", "--s--s", "");
    static final Rhythm FOLK68 = r("Arpegio 6/8", 2, 6, 0.0f, "134543", "R-----", "", "", "");
    static final Rhythm GALLOP = r("Galope", 4, 16, 0.0f, "P-PPP-PPP-PPP-PP", "R-RRR-RRR-RRR-RR", "K-KKK-KKK-KKK-KK", "----S-------S---", "H-H-H-H-H-H-H-H-");
    static final Rhythm DBLKICK = r("Doble bombo", 4, 16, 0.0f, "PPPPPPPPPPPPPPPP", "RRRRRRRRRRRRRRRR", "KKKKKKKKKKKKKKKK", "----S-------S---", "H---H---H---H---");
    static final Rhythm HALFHEAVY = r("Half-time pesado", 4, 8, 0.0f, "D---P-P-", "R---R-R-", "K--K----", "----S---", "H-H-H-H-");
    static final Rhythm BLAST = r("Blast beat", 4, 16, 0.0f, "PPPPPPPPPPPPPPPP", "RRRRRRRRRRRRRRRR", "K-K-K-K-K-K-K-K-", "-S-S-S-S-S-S-S-S", "HHHHHHHHHHHHHHHH");
    static final Rhythm DJENT = r("Djent sincopado", 4, 16, 0.0f, "P--P--P-P--P-P--", "R--R--R-R--R-R--", "K--K--K-K--K-K--", "----S-------S---", "H---H---H---H---");
    static final Rhythm PUNK = r("Punk (oi!)", 4, 8, 0.0f, "DDDDDDDD", "RRRRRRRR", "K-K-K-K-", "-S-S-S-S", "HHHHHHHH");
    static final Rhythm SKATE = r("Skate punk", 4, 8, 0.0f, "DDDDDDDD", "RRRRRRRR", "K-KK-KK-", "--S---S-", "HHHHHHHH");
    static final Rhythm BAL68 = r("Balada 6/8", 2, 6, 0.0f, "134543", "R--5--", "K-----", "---s--", "hhhhhh");
    static final Rhythm POWERBAL = r("Power ballad", 4, 8, 0.0f, "D---D-DU", "R---R-5-", "K---K-K-", "----S---", "H-H-H-H-");
    static final Rhythm BOLERO = r("Bolero", 4, 8, 0.0f, "D-uuD-uD", "R---5---", "K---K---", "---s---s", "hhhhhhhh");
    static final Rhythm SALSA = r("Montuno con clave", 4, 16, 0.0f, "S-S-SS-S-SS-S-S-", "------R-----5---", "---k---k---k---k", "s--s--s---s-s---", "H-hHh-hHH-hH-hHh");
    static final Rhythm SON = r("Son cubano", 4, 8, 0.0f, "D-UD-UDU", "---R--5-", "", "s--s--s-", "hhhhhhhh");
    static final Rhythm TANGO = r("Tango marcato", 4, 8, 0.0f, "S-S-S-S-", "R-5-R-5-", "", "", "");
    static final Rhythm TANGO_SYNC = r("Tango síncopa 3-3-2", 4, 8, 0.0f, "S--S--S-", "R--5--R-", "", "", "");
    static final Rhythm MILONGA = r("Milonga (habanera)", 4, 8, 0.0f, "S--SS-S-", "R--5R-5-", "", "", "");
    static final Rhythm CUMBIA = r("Cumbia", 4, 8, 0.0f, "-S-S-S-S", "R--5R--5", "K---K---", "--s---s-", "HhhHHhhH");
    static final Rhythm VALS = r("Vals 3/4", 3, 6, 0.0f, "--S-S-", "R-----", "k-----", "--s-s-", "");
    static final Rhythm POLKA = r("Ranchera polka", 4, 8, 0.0f, "-S-S-S-S", "R-5-R-5-", "K-K-K-K-", "-s-s-s-s", "");
    static final Rhythm HUAPANGO = r("Huapango 6/8", 2, 6, 0.0f, "DuUDuU", "R--5--", "K--K--", "-s--s-", "");
    static final Rhythm DEMBOW = r("Dembow", 4, 16, 0.0f, "D-----u-D-----u-", "R--R--R-R--R--R-", "K---K---K---K---", "---S--S----S--S-", "h-h-h-h-h-h-h-h-");
    static final Rhythm BACHATA = r("Bachata", 4, 8, 0.0f, "1-3-4-3-", "R--5-R-5", "K---K---", "---s---s", "HhhHHhhH");
    static final Rhythm BACHATA_RAS = r("Bachata rasgueo", 4, 8, 0.0f, "D-UD-UDU", "R--5-R-5", "K---K---", "---s---s", "HhhHHhhH");
    static final Rhythm BOOMBAP = r("Boom bap", 4, 16, 0.2f, "D-------u-------", "R------R--5-----", "K------K--K-----", "----S-------S---", "h-h-h-h-h-h-h-h-");
    static final Rhythm TRAP = r("Trap (half-time)", 4, 16, 0.0f, "D---------------", "R-----R---5-----", "K-----K---K-----", "--------S-------", "hhhhhhhhhhhhhhhh");
    static final Rhythm DRILL = r("Drill", 4, 16, 0.0f, "D-----------u---", "R-----R--R---5--", "K-----K--K------", "----S------S----", "hh-hhh-hhh-hhhhh");
    static final Rhythm ALBERTI = r("Arpegio Alberti", 4, 8, 0.0f, "16461646", "", "", "", "");
    static final Rhythm CORAL = r("Coral (blancas)", 4, 8, 0.0f, "d---d---", "R---R---", "", "", "");
    static final Rhythm CLASS_ARP = r("Arpegio clásico p-i-m-a", 4, 8, 0.0f, "13451345", "", "", "", "");
    static final Rhythm OSTINATO = r("Ostinato épico", 4, 16, 0.0f, "PPPPPPPPPPPPPPPP", "R-------R-------", "K-------K-K-----", "--------S-------", "");
    static final Rhythm PAD = r("Pad lento", 4, 8, 0.0f, "D-------", "R-------", "", "", "");
    static final Rhythm MARCH = r("Marcha épica", 4, 12, 0.0f, "D--D--D--DDD", "R--R--R--RRR", "K--K--K--KKK", "---S-----SSS", "");
    static final Rhythm LOFI = r("Lo-fi (swing)", 4, 16, 0.25f, "D---------u-----", "R-------5-------", "K------K--K-----", "----S-------S---", "h-h-h-hhh-h-h-h-");
    static final Rhythm HOUSE = r("House (stabs)", 4, 8, 0.0f, "-D-D-D-D", "-R-R-R-R", "K-K-K-K-", "--S---S-", "-H-H-H-H");
    static final Rhythm TRANCE = r("Trance arpegio", 4, 16, 0.0f, "1234565412345654", "-R-R-R-R-R-R-R-R", "K---K---K---K---", "----S-------S---", "--H---H---H---H-");
    static final Rhythm FUTURE = r("Future bass", 4, 16, 0.0f, "D--D--D---D--D--", "R--R--R---R--R--", "K-----K---K-----", "--------S-------", "h-h-h-h-h-h-h-h-");
    static final Rhythm SYNTHWAVE = r("Synthwave", 4, 16, 0.0f, "1-3-5-3-1-3-5-3-", "R8R8R8R8R8R8R8R8", "K-------K-------", "----S-------S---", "h-h-h-h-h-h-h-h-");
    static final Rhythm[] BASICS = {SIMPLE, NEGRAS, ARPEGIO};
    static final HashMap<String, Rhythm[]> BY_STYLE = new HashMap<>();

    Rhythm(String str, int i, int i2, float f, String str2, String str3, String str4, String str5, String str6) {
        this.name = str;
        this.beats = i;
        this.steps = i2;
        this.swing = f;
        this.gtr = pad(str2, i2);
        this.bass = pad(str3, i2);
        this.kick = pad(str4, i2);
        this.snare = pad(str5, i2);
        this.hat = pad(str6, i2);
        this.mel = pad("", i2);
        this.art = pad("", i2);
    }

    private static String pad(String str, int i) {
        if (str == null) {
            str = "";
        }
        StringBuilder sb = new StringBuilder(str);
        while (sb.length() < i) {
            sb.append('-');
        }
        return sb.substring(0, i);
    }

    public boolean hasDrums() {
        return !new StringBuilder().append(this.kick).append(this.snare).append(this.hat).toString().replace("-", "").isEmpty();
    }

    static Rhythm r(String str, int i, int i2, float f, String str2, String str3, String str4, String str5, String str6) {
        return new Rhythm(str, i, i2, f, str2, str3, str4, str5, str6);
    }

    static {
        s("Pop", POP, POP_SYNC, POP_ARP, POP_DANCE, POP_ACU);
        s("Rock", ROCK_OPEN, ROCK8, ROCK_SHUF, ROCK_HALF);
        s("Grunge", GR_VERSE, GR_CHORUS, GR_SLUDGE, GR_SOFTLOUD, GR_ACU);
        s("Indie / Alternativo", ROCK_OPEN, POP_SYNC, GR_ACU, ROCK8);
        s("Hard Rock", ROCK8, ROCK_SHUF, ROCK_OPEN, HALFHEAVY);
        s("Blues", BL_SHUF, BL_TEXAS, BL_SLOW, BL_SWING);
        s("Jazz", JZ_SWING, JZ_COMP, JZ_BALLAD, JZ_WALTZ, JZ_LATIN);
        s("Delta blues", TRAVIS, BL_SLOW, BL_SHUF, FOLK);
        s("Chicago blues", BL_SHUF, BL_TEXAS, BL_SWING, ROCK_SHUF, BL_SLOW);
        s("Texas blues", BL_TEXAS, BL_SHUF, BL_SLOW, BL_SWING);
        s("Blues menor", BL_SLOW, BL_SWING, BL_SHUF, POP_ARP);
        s("Jazz blues", JZ_SWING, JZ_COMP, BL_SWING, JZ_BALLAD);
        s("Blues rock", ROCK_SHUF, ROCK8, BL_SHUF, HALFHEAVY, ROCK_OPEN);
        s("Slow blues", BL_SLOW, JZ_BALLAD, GOSPEL);
        s("Boogie-woogie", ROCK_SHUF, BL_SHUF, BL_TEXAS);
        s("Shuffle / Jump blues", BL_SWING, JZ_SWING, BL_SHUF, ROCK_SHUF);
        s("Soul blues / R&B", SOUL, FUNK16, SLOWJAM, BL_SLOW);
        s("Blues de 8 y 16 compases", BL_SHUF, BL_SLOW, BL_SWING, TRAVIS);
        s("Blues acústico / Piedmont", TRAVIS, BOOMCHICK, FOLK, BL_SHUF);
        s("Blues británico", BL_SHUF, ROCK8, BL_SLOW, ROCK_SHUF);
        s("Bossa Nova", BOSSA, BOSSA_ARP, SAMBA);
        s("Flamenco", FL_RUMBA, FL_BULERIA, FL_SOLEA, FL_TANGOS, FL_SEVILLANAS, FL_ALZAPUA);
        s("Rumba", FL_RUMBA, FL_TANGOS, BACHATA_RAS);
        s("Reggae", RG_ONEDROP, RG_ROCKERS, RG_SKANK);
        s("Ska", SKA, RG_ROCKERS, PUNK);
        s("Funk", FUNK16, FUNK_SCRATCH, DISCO);
        s("Soul / R&B", SOUL, MOTOWN, SLOWJAM);
        s("Neo-soul", NEOSOUL, SLOWJAM, LOFI);
        s("Gospel", GOSPEL, SOUL, BL_SLOW);
        s("Country", BOOMCHICK, TRAIN, TRAVIS, BLUEGRASS);
        s("Folk / Celta", FOLK, TRAVIS, JIG, FOLK68);
        s("Metal", GALLOP, DBLKICK, HALFHEAVY, BLAST, DJENT);
        s("Punk", PUNK, SKATE, ROCK8);
        s("Balada", POP_ARP, BAL68, POWERBAL, POP_ACU);
        s("Pop rock español", POP, ROCK_OPEN, FL_RUMBA, POP_DANCE);
        s("Bolero", BOLERO, POP_ARP, VALS);
        s("Salsa", SALSA, SON, JZ_LATIN);
        s("Tango", TANGO, TANGO_SYNC, MILONGA, VALS);
        s("Cumbia", CUMBIA, POLKA);
        s("Ranchera / Mariachi", VALS, POLKA, HUAPANGO);
        s("Reggaetón / Urbano", DEMBOW, TRAP, DRILL);
        s("Hip-hop / Trap", BOOMBAP, TRAP, DRILL, LOFI);
        s("Bachata", BACHATA, BACHATA_RAS);
        s("Clásica", CLASS_ARP, ALBERTI, CORAL, VALS);
        s("Cine / Épica", OSTINATO, MARCH, PAD, BAL68);
        s("Lo-fi / Chill", LOFI, BOOMBAP, NEOSOUL);
        s("EDM / Electrónica", HOUSE, TRANCE, FUTURE, SYNTHWAVE);
        s("K-Pop / J-Pop", POP_DANCE, POP_SYNC, FUTURE, POP);
        USER = new ArrayList();
        VARS = new HashMap<>();
    }

    static void s(String str, Rhythm... rhythmArr) {
        BY_STYLE.put(str, rhythmArr);
    }

    public static Rhythm custom(String str, int i, int i2, float f, String str2, String str3, String str4, String str5, String str6) {
        return custom(str, i, i2, f, str2, str3, str4, str5, str6, "");
    }

    public static Rhythm custom(String str, int i, int i2, float f, String str2, String str3, String str4, String str5, String str6, String str7) {
        return custom(str, i, i2, f, str2, str3, str4, str5, str6, str7, "");
    }

    public static Rhythm custom(String str, int i, int i2, float f, String str2, String str3, String str4, String str5, String str6, String str7, String str8) {
        Rhythm rhythm = new Rhythm(str, i, i2, f, str2, str3, str4, str5, str6);
        rhythm.mel = pad(str7, i2);
        rhythm.art = pad(str8, i2);
        rhythm.user = true;
        return rhythm;
    }

    public boolean hasMelody() {
        return !this.mel.replace("-", "").isEmpty();
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences("armonia", 0);
    }

    public static void loadUser(Context context) {
        USER.clear();
        for (String str : prefs(context).getString("user_rhythms", "").split("\n")) {
            String[] split = str.split("\t", -1);
            if (split.length >= 9) {
                try {
                    USER.add(custom(split[0], Integer.parseInt(split[1]), Integer.parseInt(split[2]), Float.parseFloat(split[3]), split[4], split[5], split[6], split[7], split[8], split.length > 9 ? split[9] : "", split.length > 10 ? split[10] : ""));
                } catch (Exception e) {
                }
            }
        }
    }

    private static void saveAll(Context context) {
        StringBuilder sb = new StringBuilder();
        for (Rhythm rhythm : USER) {
            if (sb.length() > 0) {
                sb.append('\n');
            }
            sb.append(rhythm.name).append('\t').append(rhythm.beats).append('\t').append(rhythm.steps).append('\t').append(rhythm.swing).append('\t').append(rhythm.gtr).append('\t').append(rhythm.bass).append('\t').append(rhythm.kick).append('\t').append(rhythm.snare).append('\t').append(rhythm.hat).append('\t').append(rhythm.mel).append('\t').append(rhythm.art);
        }
        prefs(context).edit().putString("user_rhythms", sb.toString()).apply();
    }

    public static Rhythm saveUser(Context context, Rhythm rhythm) {
        for (int size = USER.size() - 1; size >= 0; size--) {
            if (USER.get(size).name.equals(rhythm.name)) {
                USER.remove(size);
            }
        }
        USER.add(0, rhythm);
        saveAll(context);
        return rhythm;
    }

    public static void deleteUser(Context context, String str) {
        for (int size = USER.size() - 1; size >= 0; size--) {
            if (USER.get(size).name.equals(str)) {
                USER.remove(size);
            }
        }
        saveAll(context);
    }

    public String label() {
        return this.user ? "★ " + this.name : this.name;
    }

    public static synchronized List<Rhythm> variantsOf(Rhythm rhythm) {
        List<Rhythm> list;
        int i;
        synchronized (Rhythm.class) {
            list = VARS.get(rhythm);
            if (list == null) {
                ArrayList arrayList = new ArrayList();
                if (!rhythm.user) {
                    boolean matches = rhythm.gtr.matches(".*[DdUuSs].*");
                    if (matches) {
                        StringBuilder sb = new StringBuilder();
                        char[] charArray = rhythm.gtr.toCharArray();
                        int length = charArray.length;
                        int i2 = 0;
                        int i3 = 0;
                        while (i2 < length) {
                            char c = charArray[i2];
                            if ("DdUuSs".indexOf(c) >= 0) {
                                i = i3 + 1;
                                sb.append("13456543".charAt(i3 % "13456543".length()));
                            } else {
                                if (c == 'X') {
                                    c = '-';
                                }
                                sb.append(c);
                                i = i3;
                            }
                            i2++;
                            i3 = i;
                        }
                        arrayList.add(derive(rhythm, "arpegiado", sb.toString(), rhythm.bass, rhythm.kick, rhythm.snare, rhythm.hat));
                    }
                    if (rhythm.gtr.matches(".*[DdUu].*")) {
                        StringBuilder sb2 = new StringBuilder();
                        for (char c2 : rhythm.gtr.toCharArray()) {
                            if (c2 == 'D' || c2 == 'U') {
                                c2 = 'P';
                            } else if (c2 == 'd' || c2 == 'u') {
                                c2 = 'p';
                            }
                            sb2.append(c2);
                        }
                        arrayList.add(derive(rhythm, "palm-mute", sb2.toString(), rhythm.bass, rhythm.kick, rhythm.snare, rhythm.hat));
                    }
                    if (rhythm.hasDrums() && rhythm.beats == 4) {
                        int max = Math.max(1, rhythm.steps / rhythm.beats);
                        char[] blankArr = blankArr(rhythm.steps);
                        char[] blankArr2 = blankArr(rhythm.steps);
                        char[] blankArr3 = blankArr(rhythm.steps);
                        blankArr[0] = 'K';
                        blankArr[Math.min(rhythm.steps - 1, Math.round((rhythm.steps * 5) / 8.0f))] = 'k';
                        blankArr2[rhythm.steps / 2] = 'S';
                        for (int i4 = 0; i4 < rhythm.steps; i4 += max) {
                            blankArr3[i4] = 'H';
                        }
                        arrayList.add(derive(rhythm, "medio tiempo", rhythm.gtr, rhythm.bass, new String(blankArr), new String(blankArr2), new String(blankArr3)));
                        arrayList.add(derive(rhythm, "acústico", rhythm.gtr, rhythm.bass, "", "", ""));
                    }
                    if (matches && rhythm.steps >= 8) {
                        arrayList.add(derive(rhythm, "sincopado", rhythm.gtr.substring(1) + rhythm.gtr.charAt(0), rhythm.bass, rhythm.kick, rhythm.snare, rhythm.hat));
                    }
                    if (rhythm.hasDrums()) {
                        char[] blankArr4 = blankArr(rhythm.steps);
                        for (int i5 = 0; i5 < rhythm.steps; i5++) {
                            blankArr4[i5] = i5 % 2 == 0 ? 'H' : 'h';
                        }
                        arrayList.add(derive(rhythm, "charles continuo", rhythm.gtr, rhythm.bass, rhythm.kick, rhythm.snare, new String(blankArr4)));
                    }
                    if (!rhythm.bass.replace("-", "").isEmpty()) {
                        arrayList.add(derive(rhythm, "sin bajo", rhythm.gtr, "", rhythm.kick, rhythm.snare, rhythm.hat));
                    }
                    if (rhythm.beats == 4 && !rhythm.bass.contains("L")) {
                        int max2 = Math.max(1, rhythm.steps / rhythm.beats);
                        char[] blankArr5 = blankArr(rhythm.steps);
                        for (int i6 = 0; i6 < rhythm.steps; i6 += max2) {
                            blankArr5[i6] = 'L';
                        }
                        arrayList.add(derive(rhythm, "walking bass", rhythm.gtr, new String(blankArr5), rhythm.kick, rhythm.snare, rhythm.hat));
                    }
                }
                VARS.put(rhythm, arrayList);
                list = arrayList;
            }
        }
        return list;
    }

    private static char[] blankArr(int i) {
        char[] cArr = new char[i];
        for (int i2 = 0; i2 < i; i2++) {
            cArr[i2] = '-';
        }
        return cArr;
    }

    private static Rhythm derive(Rhythm rhythm, String str, String str2, String str3, String str4, String str5, String str6) {
        Rhythm rhythm2 = new Rhythm(rhythm.name + " · " + str, rhythm.beats, rhythm.steps, rhythm.swing, str2, str3, str4, str5, str6);
        rhythm2.mel = rhythm.mel;
        rhythm2.art = rhythm.art;
        return rhythm2;
    }

    public static List<Rhythm> expand(List<Rhythm> list) {
        ArrayList arrayList = new ArrayList();
        for (Rhythm rhythm : list) {
            arrayList.add(rhythm);
            arrayList.addAll(variantsOf(rhythm));
        }
        return arrayList;
    }

    public static int totalCount() {
        int i = 0;
        Iterator<List<Rhythm>> it = all().values().iterator();
        while (true) {
            int i2 = i;
            if (!it.hasNext()) {
                return i2;
            }
            i = expand(it.next()).size() + i2;
        }
    }

    public static List<Rhythm> forStyle(String str) {
        ArrayList arrayList = new ArrayList();
        Rhythm[] rhythmArr = BY_STYLE.get(str);
        if (rhythmArr != null) {
            for (Rhythm rhythm : rhythmArr) {
                arrayList.add(rhythm);
            }
        }
        for (Rhythm rhythm2 : BASICS) {
            if (!arrayList.contains(rhythm2)) {
                arrayList.add(rhythm2);
            }
        }
        List<Rhythm> expand = expand(arrayList);
        expand.addAll(USER);
        return expand;
    }

    public static LinkedHashMap<String, List<Rhythm>> all() {
        LinkedHashMap<String, List<Rhythm>> linkedHashMap = new LinkedHashMap<>();
        if (!USER.isEmpty()) {
            linkedHashMap.put("★ Mis ritmos", new ArrayList(USER));
        }
        ArrayList arrayList = new ArrayList();
        ArrayList arrayList2 = new ArrayList();
        for (Rhythm rhythm : BASICS) {
            arrayList2.add(rhythm);
            arrayList.add(rhythm);
        }
        linkedHashMap.put("Básicos", arrayList2);
        for (ProgressionDB.Style style : ProgressionDB.STYLES) {
            Rhythm[] rhythmArr = BY_STYLE.get(style.name);
            if (rhythmArr != null) {
                ArrayList arrayList3 = new ArrayList();
                for (Rhythm rhythm2 : rhythmArr) {
                    if (!arrayList.contains(rhythm2)) {
                        arrayList3.add(rhythm2);
                        arrayList.add(rhythm2);
                    }
                }
                if (!arrayList3.isEmpty()) {
                    linkedHashMap.put(style.name, arrayList3);
                }
            }
        }
        return linkedHashMap;
    }
}
