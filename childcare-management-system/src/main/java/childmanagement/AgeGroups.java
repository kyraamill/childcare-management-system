package childmanagement;

import java.time.LocalDate;
import java.time.Period;

/**
 * Works out a child's group from their age, so the group moves up automatically as they get older.
 * Keep in step with src/data/child-groups.js on the front end.
 */
public final class AgeGroups {
    public static final String LAMBS = "Lambs";           // 0-1 years
    public static final String CUBS = "Cubs";             // 1-3 years
    public static final String SUNFLOWERS = "Sunflowers"; // 3-5 years
    public static final String BLUEBIRDS = "Bluebirds";   // 6+ years

    private AgeGroups() { }

    /** The group for a child born on dateOfBirth, as of today; null if the date of birth is unknown. */
    public static String groupFor(LocalDate dateOfBirth) {
        return groupFor(dateOfBirth, LocalDate.now());
    }

    public static String groupFor(LocalDate dateOfBirth, LocalDate today) {
        if (dateOfBirth == null) return null;
        int age = Period.between(dateOfBirth, today).getYears();
        if (age <= 1) return LAMBS;
        if (age <= 3) return CUBS;
        if (age <= 5) return SUNFLOWERS;
        return BLUEBIRDS;
    }
}
