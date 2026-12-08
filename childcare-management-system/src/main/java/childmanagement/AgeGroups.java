package childmanagement;

import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

/**
 * Children are grouped by age band (Lambs, Cubs, Sunflowers, Birds), and each band is split into
 * ten color groups, e.g. "Red Cubs", "Blue Cubs". Each color group has a maximum size.
 * Keep the bands, sizes and colors in step with src/data/child-groups.js on the front end.
 */
public final class AgeGroups {
    public static final String LAMBS = "Lambs";           // 0-1 years
    public static final String CUBS = "Cubs";             // 1-3 years
    public static final String SUNFLOWERS = "Sunflowers"; // 3-5 years
    public static final String BIRDS = "Birds";           // 6+ years

    /** The ten color groups in every age band, in the order they are filled. */
    public static final List<String> COLORS = List.of(
            "Red", "Orange", "Yellow", "Green", "Blue", "Purple", "Pink", "Teal", "Silver", "Gold");

    private AgeGroups() { }

    /** The age band for a child born on dateOfBirth, as of today; null if the date of birth is unknown. */
    public static String bandFor(LocalDate dateOfBirth) {
        return bandFor(dateOfBirth, LocalDate.now());
    }

    public static String bandFor(LocalDate dateOfBirth, LocalDate today) {
        if (dateOfBirth == null) return null;
        int age = Period.between(dateOfBirth, today).getYears();
        if (age <= 1) return LAMBS;
        if (age <= 3) return CUBS;
        if (age <= 5) return SUNFLOWERS;
        return BIRDS;
    }

    /** The most children allowed in one color group of the band. */
    public static int maxSize(String band) {
        return switch (band) {
            case LAMBS -> 2;
            case CUBS -> 3;
            case SUNFLOWERS -> 4;
            case BIRDS -> 6;
            default -> throw new IllegalArgumentException("Unknown age band: " + band);
        };
    }

    /** All ten color groups of a band, e.g. "Red Cubs" ... "Gold Cubs". */
    public static List<String> groupsIn(String band) {
        List<String> groups = new ArrayList<>();
        for (String color : COLORS) groups.add(color + " " + band);
        return Collections.unmodifiableList(groups);
    }

    /** True if group is one of the color groups of band (e.g. "Blue Cubs" in Cubs). */
    public static boolean isGroupIn(String group, String band) {
        return group != null && band != null && groupsIn(band).contains(group);
    }

    /**
     * The first color group of the band that still has room, given how many active children are
     * in each group now; null if all ten are full.
     */
    public static String firstWithRoom(String band, Map<String, Integer> childrenPerGroup) {
        int max = maxSize(band);
        for (String group : groupsIn(band)) {
            if (childrenPerGroup.getOrDefault(group, 0) < max) return group;
        }
        return null;
    }
}
