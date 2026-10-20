-- ============================================================
-- Child Care Management System - demo.sql (Assignment 5)
-- 18 required functionalities, in the order of the assignment.
--
-- HOW TO USE
--   1. Reset to a clean state: run schema.sql, then seed.sql.
--   2. Run this file ONE STATEMENT AT A TIME: highlight the
--      statement(s) and press Ctrl+Shift+Enter (runs the selection).
--      Do not run the whole file at once, or you won't see the
--      "before" results.
--   3. For each step: run BEFORE, then ACTION, then AFTER.
--   4. Read-only steps (login, views) have nothing to change.
--
-- NOTE: Some steps use fixed AttendanceID / PaymentID numbers.
--   They match a fresh run of seed.sql. If a number looks wrong,
--   check the BEFORE query output and use the ID shown there.
-- ============================================================

USE childcare_test;


-- ============================================================
-- 1. SUCCESSFUL LOGIN (staff or caretaker)
--    No data changes. A login succeeds when exactly one row returns.
-- ============================================================

-- Table contents (for reference)
SELECT * FROM logincredentials;

-- ACTION: caretaker Jane Doe logs in with the correct password
SELECT l.Username, l.Role
FROM logincredentials l
JOIN primarycaretakerrecord p ON p.Username = l.Username
WHERE l.Username = 'JaneD03' AND l.Password = 'Care1234' AND p.ArchivedStatus = 'Active'
UNION
SELECT l.Username, l.Role
FROM logincredentials l
JOIN staffrecords s ON s.Username = l.Username
WHERE l.Username = 'JaneD03' AND l.Password = 'Care1234' AND s.ArchivedStatus = 'Active';
-- Expected: 1 row (JaneD03, Caretaker)

-- Staff version of the same check
SELECT l.Username, l.Role
FROM logincredentials l
JOIN staffrecords s ON s.Username = l.Username
WHERE l.Username = 'JohnD03' AND l.Password = 'Staff1234' AND s.ArchivedStatus = 'Active'
UNION
SELECT l.Username, l.Role
FROM logincredentials l
JOIN primarycaretakerrecord p ON p.Username = l.Username
WHERE l.Username = 'JohnD03' AND l.Password = 'Staff1234' AND p.ArchivedStatus = 'Active';
-- Expected: 1 row (JohnD03, Staff)


-- ============================================================
-- 2. INVALID LOGIN
--    No data changes. A failed login returns 0 rows.
-- ============================================================

-- ACTION: Jane Doe with a WRONG password
SELECT l.Username, l.Role
FROM logincredentials l
JOIN primarycaretakerrecord p ON p.Username = l.Username
WHERE l.Username = 'JaneD03' AND l.Password = 'WrongPass99' AND p.ArchivedStatus = 'Active'
UNION
SELECT l.Username, l.Role
FROM logincredentials l
JOIN staffrecords s ON s.Username = l.Username
WHERE l.Username = 'JaneD03' AND l.Password = 'WrongPass99' AND s.ArchivedStatus = 'Active';
-- Expected: 0 rows (empty result)


-- ============================================================
-- 3. ADD A NEW USER
--    Approve Priya Nair's pending caretaker request.
-- ============================================================

-- BEFORE
SELECT * FROM adduserrequestsqueue;
SELECT * FROM userrequests;
SELECT * FROM logincredentials;
SELECT * FROM primarycaretakerrecord;

-- ACTION (run these four statements together, in this order)
INSERT INTO logincredentials (Username, Email, Password, Role)
VALUES ('PriyaN05', 'Priya.Nair@gmail.com', 'Care9012', 'Caretaker');

INSERT INTO primarycaretakerrecord
  (FirstName, LastName, Email, PhoneNumber, AddressLine1, AddressLine2, City, State, ZipCode, Username)
SELECT FirstName, LastName, Email, PhoneNumber, AddressLine1, AddressLine2, City, State, ZipCode, 'PriyaN05'
FROM userrequests
WHERE LastName = 'Nair' AND FirstName = 'Priya';

DELETE FROM adduserrequestsqueue WHERE LastName = 'Nair' AND FirstName = 'Priya';
DELETE FROM userrequests         WHERE LastName = 'Nair' AND FirstName = 'Priya';

-- AFTER
SELECT * FROM adduserrequestsqueue;
SELECT * FROM userrequests;
SELECT * FROM logincredentials;
SELECT * FROM primarycaretakerrecord;


-- ============================================================
-- 4. REMOVE (ARCHIVE) AN EXISTING USER
--    Archive staff member Sara Kim; the row is kept, not deleted.
-- ============================================================

-- BEFORE
SELECT * FROM removeuserrequestsqueue;
SELECT FirstName, LastName, Username, ArchivedStatus FROM staffrecords;

-- ACTION
UPDATE staffrecords SET ArchivedStatus = 'Archived' WHERE Username = 'SaraK09';
DELETE FROM removeuserrequestsqueue WHERE LastName = 'Kim' AND FirstName = 'Sara';
DELETE FROM userrequests            WHERE LastName = 'Kim' AND FirstName = 'Sara';

-- AFTER
SELECT * FROM removeuserrequestsqueue;
SELECT FirstName, LastName, Username, ArchivedStatus FROM staffrecords;

-- BONUS: an archived user can no longer log in (0 rows expected)
SELECT l.Username
FROM logincredentials l
JOIN staffrecords s ON s.Username = l.Username
WHERE l.Username = 'SaraK09' AND l.Password = 'Staff5678' AND s.ArchivedStatus = 'Active';


-- ============================================================
-- 5. MODIFY A USER'S PROFILE
--    Mark Perez changes his phone number and address.
-- ============================================================

-- BEFORE
SELECT FirstName, LastName, PhoneNumber, AddressLine1, City, ZipCode
FROM primarycaretakerrecord WHERE FirstName = 'Mark' AND LastName = 'Perez';

-- ACTION
UPDATE primarycaretakerrecord
SET PhoneNumber = '5125559999',
    AddressLine1 = '42 New Street',
    AddressLine2 = NULL,
    City = 'ROUND ROCK',
    ZipCode = '78664'
WHERE FirstName = 'Mark' AND LastName = 'Perez';

-- AFTER
SELECT FirstName, LastName, PhoneNumber, AddressLine1, City, ZipCode
FROM primarycaretakerrecord WHERE FirstName = 'Mark' AND LastName = 'Perez';


-- ============================================================
-- 6. VIEW ALL USERS
--    Staff + primary caretakers together. Shows Priya (added),
--    Sara (archived) and Mark's new phone number.
-- ============================================================

SELECT 'Staff' AS UserType, FirstName, LastName, Email, PhoneNumber, Username, ArchivedStatus
FROM staffrecords
UNION ALL
SELECT 'Caretaker', FirstName, LastName, Email, PhoneNumber, Username, ArchivedStatus
FROM primarycaretakerrecord
ORDER BY UserType, LastName, FirstName;


-- ============================================================
-- 7. ADD A CHILD
--    Approve the pending request for Mia Perez.
-- ============================================================

-- BEFORE
SELECT * FROM addchildrequestsqueue;
SELECT * FROM childrequests;
SELECT * FROM childrecords;

-- ACTION
INSERT INTO childrecords
  (FirstName, LastName, DateOfBirth, PrimaryCaretakerFirstName, PrimaryCaretakerLastName, MedicationInfo, `Group`)
SELECT FirstName, LastName, DateOfBirth, PrimaryCaretakerFirstName, PrimaryCaretakerLastName, MedicationInfo, `Group`
FROM childrequests
WHERE FirstName = 'Mia' AND LastName = 'Perez';

DELETE FROM addchildrequestsqueue WHERE LastName = 'Perez' AND FirstName = 'Mia';
DELETE FROM childrequests         WHERE FirstName = 'Mia'  AND LastName = 'Perez';

-- AFTER
SELECT * FROM addchildrequestsqueue;
SELECT * FROM childrequests;
SELECT * FROM childrecords;


-- ============================================================
-- 8. REMOVE (ARCHIVE) A CHILD
--    Archive Noah Doe. His attendance and payment history stays.
-- ============================================================

-- BEFORE
SELECT * FROM removechildrequestsqueue;
SELECT FirstName, LastName, `Group`, ArchivedStatus FROM childrecords;

-- ACTION
UPDATE childrecords SET ArchivedStatus = 'Archived' WHERE FirstName = 'Noah' AND LastName = 'Doe';
DELETE FROM removechildrequestsqueue WHERE LastName = 'Doe' AND FirstName = 'Noah';
DELETE FROM childrequests            WHERE FirstName = 'Noah' AND LastName = 'Doe';

-- AFTER
SELECT * FROM removechildrequestsqueue;
SELECT FirstName, LastName, `Group`, ArchivedStatus FROM childrecords;


-- ============================================================
-- 9. VIEW ALL CHILDREN
-- ============================================================

SELECT c.FirstName, c.LastName, c.DateOfBirth, c.`Group`, c.MedicationInfo,
       CONCAT(c.PrimaryCaretakerFirstName, ' ', c.PrimaryCaretakerLastName) AS PrimaryCaretaker,
       c.ArchivedStatus
FROM childrecords c
ORDER BY c.LastName, c.FirstName;


-- ============================================================
-- 10. ADD A SECONDARY CARETAKER
--     Add Maria Gonzalez and authorize her for Emma Doe.
-- ============================================================

-- BEFORE
SELECT * FROM secondarycaretakerrecord;
SELECT * FROM childtosecondarycaretaker;

-- ACTION (run both statements together, in this order)
INSERT INTO secondarycaretakerrecord
  (FirstName, LastName, Email, PhoneNumber, AddressLine1, AddressLine2, City, State, ZipCode)
VALUES
  ('Maria', 'Gonzalez', 'Maria.Gonzalez@gmail.com', '5125550199', '310 Cedar St', NULL, 'AUSTIN', 'TX', '78702');

INSERT INTO childtosecondarycaretaker
  (ChildFirstName, ChildLastName, SecondaryCaretakerFirstName, SecondaryCaretakerLastName)
VALUES ('Emma', 'Doe', 'Maria', 'Gonzalez');

-- AFTER
SELECT * FROM secondarycaretakerrecord;
SELECT * FROM childtosecondarycaretaker;


-- ============================================================
-- 11. REMOVE (ARCHIVE) A SECONDARY CARETAKER
--     Archive Robert Perez; the row and child link are kept.
-- ============================================================

-- BEFORE
SELECT FirstName, LastName, ArchivedStatus FROM secondarycaretakerrecord;

-- ACTION
UPDATE secondarycaretakerrecord SET ArchivedStatus = 'Archived'
WHERE FirstName = 'Robert' AND LastName = 'Perez';

-- AFTER
SELECT FirstName, LastName, ArchivedStatus FROM secondarycaretakerrecord;


-- ============================================================
-- 12. ADD A NEW ATTENDANCE ENTRY (DROP-OFF)
--     Mia Perez is dropped off by her father; Staff12 records it.
--     PickUpTime and pick-up caretaker columns stay NULL until collected.
-- ============================================================

-- BEFORE
SELECT * FROM attendancerecord;

-- ACTION
INSERT INTO attendancerecord
  (ChildFirstName, ChildLastName, DropOffTime, Status,
   DropOffPrimaryCaretakerFirstName, DropOffPrimaryCaretakerLastName, StaffUsername)
VALUES
  ('Mia', 'Perez', NOW(), 'Present', 'Mark', 'Perez', 'Staff12');

-- AFTER
SELECT * FROM attendancerecord;


-- ============================================================
-- 13. MODIFY ATTENDANCE ENTRY (PICK-UP)
--     Lucas Perez is picked up by his secondary caretaker Robert Perez.
--     Check his AttendanceID in the BEFORE output (it is 4 on a fresh seed).
-- ============================================================

-- BEFORE
SELECT AttendanceID, ChildFirstName, ChildLastName, DropOffTime, PickUpTime, Status,
       DropOffPrimaryCaretakerFirstName, DropOffPrimaryCaretakerLastName,
       PickUpSecondaryCaretakerFirstName, PickUpSecondaryCaretakerLastName
FROM attendancerecord WHERE ChildFirstName = 'Lucas' AND ChildLastName = 'Perez';

-- ACTION
UPDATE attendancerecord
SET PickUpTime = NOW(), 
    Status = 'Picked Up',
    PickUpSecondaryCaretakerFirstName = 'Robert',
    PickUpSecondaryCaretakerLastName = 'Perez'
WHERE AttendanceID = 4;

-- AFTER
SELECT AttendanceID, ChildFirstName, ChildLastName, DropOffTime, PickUpTime, Status,
       DropOffPrimaryCaretakerFirstName, DropOffPrimaryCaretakerLastName,
       PickUpSecondaryCaretakerFirstName, PickUpSecondaryCaretakerLastName
FROM attendancerecord WHERE ChildFirstName = 'Lucas' AND ChildLastName = 'Perez';


-- ============================================================
-- 14. VIEW ATTENDANCE FOR A PARTICULAR CHILD (Emma Doe)
-- ============================================================

SELECT AttendanceID, ChildFirstName, ChildLastName, DropOffTime, PickUpTime, Status, StaffUsername
FROM attendancerecord
WHERE ChildFirstName = 'Emma' AND ChildLastName = 'Doe'
ORDER BY DropOffTime;


-- ============================================================
-- 15. VIEW ATTENDANCE FOR A PARTICULAR DAY
--     Seed data has full records for 2026-10-19. For "today",
--     change the date (the demo steps above use NOW()).
-- ============================================================

SELECT AttendanceID, ChildFirstName, ChildLastName, DropOffTime, PickUpTime, Status, StaffUsername
FROM attendancerecord
WHERE DATE(DropOffTime) = '2026-10-19'
ORDER BY DropOffTime;

-- Same query for the current day
SELECT AttendanceID, ChildFirstName, ChildLastName, DropOffTime, PickUpTime, Status, StaffUsername
FROM attendancerecord
WHERE DATE(DropOffTime) = CURDATE()
ORDER BY DropOffTime;


-- ============================================================
-- 16. ADD A PAYMENT RECORD FOR A CHILD
--     New $250 charge for Emma Doe. AmountPaid defaults to 0
--     and Status defaults to 'Pending'.
-- ============================================================

-- BEFORE
SELECT * FROM paymentrecords WHERE ChildFirstName = 'Emma' AND ChildLastName = 'Doe';

-- ACTION
INSERT INTO paymentrecords (ChildFirstName, ChildLastName, AmountDue)
VALUES ('Emma', 'Doe', 250.00);

-- AFTER
SELECT * FROM paymentrecords WHERE ChildFirstName = 'Emma' AND ChildLastName = 'Doe';


-- ============================================================
-- 17. MODIFY THE PAYMENT RECORD WHEN A PAYMENT IS MADE
--     Lucas Perez pays his full $275. Check his PaymentID in the
--     BEFORE output (it is 3 on a fresh seed).
-- ============================================================

-- BEFORE
SELECT * FROM paymentrecords WHERE ChildFirstName = 'Lucas' AND ChildLastName = 'Perez';

-- ACTION
UPDATE paymentrecords
SET AmountPaid = 275.00, Status = 'Paid', PaidAt = NOW()
WHERE PaymentID = 3;

-- AFTER
SELECT * FROM paymentrecords WHERE ChildFirstName = 'Lucas' AND ChildLastName = 'Perez';

-- OPTIONAL: a partial payment instead (Status = 'Partial'), e.g. on the
-- Noah Doe record (PaymentID = 2), which already shows how Partial looks.


-- ============================================================
-- 18. VIEW PAYMENT RECORDS FOR A CHILD (Emma Doe)
-- ============================================================

SELECT PaymentID, ChildFirstName, ChildLastName, AmountDue, AmountPaid,
       (AmountDue - AmountPaid) AS Balance, Status, RecordedAt, PaidAt
FROM paymentrecords
WHERE ChildFirstName = 'Emma' AND ChildLastName = 'Doe'
ORDER BY RecordedAt;

-- Total balance owed by Emma
SELECT ChildFirstName, ChildLastName,
       SUM(AmountDue) AS TotalDue, SUM(AmountPaid) AS TotalPaid,
       SUM(AmountDue - AmountPaid) AS Balance
FROM paymentrecords
WHERE ChildFirstName = 'Emma' AND ChildLastName = 'Doe'
GROUP BY ChildFirstName, ChildLastName;