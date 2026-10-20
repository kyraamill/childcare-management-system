-- ============================================================
-- Child Care Management System - demo.sql (Assignment 5)
-- 18 required functionalities, in the order of the assignment.
-- ============================================================

USE childcare_test;

-- ============================================================
-- 1. SUCCESSFUL LOGIN (staff or caretaker)
-- ============================================================
SELECT l.Username, l.Role
FROM logincredentials l
JOIN primarycaretakerrecord p ON p.Username = l.Username
WHERE l.Username = 'JaneD03' AND l.Password = 'Care1234' AND p.ArchivedStatus = 'Active'
UNION
SELECT l.Username, l.Role
FROM logincredentials l
JOIN staffrecords s ON s.Username = l.Username
WHERE l.Username = 'JaneD03' AND l.Password = 'Care1234' AND s.ArchivedStatus = 'Active';

-- ============================================================
-- 2. INVALID LOGIN
-- ============================================================
SELECT l.Username, l.Role
FROM logincredentials l
JOIN primarycaretakerrecord p ON p.Username = l.Username
WHERE l.Username = 'JaneD03' AND l.Password = 'WrongPass99' AND p.ArchivedStatus = 'Active'
UNION
SELECT l.Username, l.Role
FROM logincredentials l
JOIN staffrecords s ON s.Username = l.Username
WHERE l.Username = 'JaneD03' AND l.Password = 'WrongPass99' AND s.ArchivedStatus = 'Active';

-- ============================================================
-- 3. ADD A NEW USER
-- ============================================================
INSERT INTO logincredentials (Username, Email, Password, Role)
VALUES ('PriyaN05', 'Priya.Nair@gmail.com', 'Care9012', 'Caretaker');

INSERT INTO primarycaretakerrecord
  (FirstName, LastName, Email, PhoneNumber, AddressLine1, AddressLine2, City, State, ZipCode, Username)
SELECT FirstName, LastName, Email, PhoneNumber, AddressLine1, AddressLine2, City, State, ZipCode, 'PriyaN05'
FROM userrequests
WHERE LastName = 'Nair' AND FirstName = 'Priya';

DELETE FROM adduserrequestsqueue WHERE LastName = 'Nair' AND FirstName = 'Priya';
DELETE FROM userrequests         WHERE LastName = 'Nair' AND FirstName = 'Priya';

-- ============================================================
-- 4. REMOVE (ARCHIVE) AN EXISTING USER
-- ============================================================
UPDATE staffrecords SET ArchivedStatus = 'Archived' WHERE Username = 'SaraK09';
DELETE FROM removeuserrequestsqueue WHERE LastName = 'Kim' AND FirstName = 'Sara';
DELETE FROM userrequests            WHERE LastName = 'Kim' AND FirstName = 'Sara';

-- ============================================================
-- 5. MODIFY A USER'S PROFILE
-- ============================================================
UPDATE primarycaretakerrecord
SET PhoneNumber = '5125559999',
    AddressLine1 = '42 New Street',
    AddressLine2 = NULL,
    City = 'ROUND ROCK',
    ZipCode = '78664'
WHERE FirstName = 'Mark' AND LastName = 'Perez';

-- ============================================================
-- 6. VIEW ALL USERS
-- ============================================================
SELECT 'Staff' AS UserType, FirstName, LastName, Email, PhoneNumber, Username, ArchivedStatus
FROM staffrecords
UNION ALL
SELECT 'Caretaker', FirstName, LastName, Email, PhoneNumber, Username, ArchivedStatus
FROM primarycaretakerrecord
ORDER BY UserType, LastName, FirstName;

-- ============================================================
-- 7. ADD A CHILD
-- ============================================================
INSERT INTO childrecords
  (FirstName, LastName, DateOfBirth, PrimaryCaretakerFirstName, PrimaryCaretakerLastName, MedicationInfo, `Group`)
SELECT FirstName, LastName, DateOfBirth, PrimaryCaretakerFirstName, PrimaryCaretakerLastName, MedicationInfo, `Group`
FROM childrequests
WHERE FirstName = 'Mia' AND LastName = 'Perez';

DELETE FROM addchildrequestsqueue WHERE LastName = 'Perez' AND FirstName = 'Mia';
DELETE FROM childrequests         WHERE FirstName = 'Mia'  AND LastName = 'Perez';

-- ============================================================
-- 8. REMOVE (ARCHIVE) A CHILD
-- ============================================================
UPDATE childrecords SET ArchivedStatus = 'Archived' WHERE FirstName = 'Noah' AND LastName = 'Doe';
DELETE FROM removechildrequestsqueue WHERE LastName = 'Doe' AND FirstName = 'Noah';
DELETE FROM childrequests            WHERE FirstName = 'Noah' AND LastName = 'Doe';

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
-- ============================================================
INSERT INTO secondarycaretakerrecord
  (FirstName, LastName, Email, PhoneNumber, AddressLine1, AddressLine2, City, State, ZipCode)
VALUES
  ('Maria', 'Gonzalez', 'Maria.Gonzalez@gmail.com', '5125550199', '310 Cedar St', NULL, 'AUSTIN', 'TX', '78702');

INSERT INTO childtosecondarycaretaker
  (ChildFirstName, ChildLastName, SecondaryCaretakerFirstName, SecondaryCaretakerLastName)
VALUES ('Emma', 'Doe', 'Maria', 'Gonzalez');

-- ============================================================
-- 11. REMOVE (ARCHIVE) A SECONDARY CARETAKER
-- ============================================================
UPDATE secondarycaretakerrecord SET ArchivedStatus = 'Archived'
WHERE FirstName = 'Robert' AND LastName = 'Perez';

-- ============================================================
-- 12. ADD A NEW ATTENDANCE ENTRY (DROP-OFF)
-- ============================================================
INSERT INTO attendancerecord
  (ChildFirstName, ChildLastName, DropOffTime, Status,
   DropOffPrimaryCaretakerFirstName, DropOffPrimaryCaretakerLastName, StaffUsername)
VALUES
  ('Mia', 'Perez', NOW(), 'Present', 'Mark', 'Perez', 'Staff12');

-- ============================================================
-- 13. MODIFY ATTENDANCE ENTRY (PICK-UP)
-- ============================================================
UPDATE attendancerecord
SET PickUpTime = NOW(), 
    Status = 'Picked Up',
    PickUpSecondaryCaretakerFirstName = 'Robert',
    PickUpSecondaryCaretakerLastName = 'Perez'
WHERE AttendanceID = 4;

-- ============================================================
-- 14. VIEW ATTENDANCE FOR A PARTICULAR CHILD (Emma Doe)
-- ============================================================
SELECT AttendanceID, ChildFirstName, ChildLastName, DropOffTime, PickUpTime, Status, StaffUsername
FROM attendancerecord
WHERE ChildFirstName = 'Emma' AND ChildLastName = 'Doe'
ORDER BY DropOffTime;

-- ============================================================
-- 15. VIEW ATTENDANCE FOR A PARTICULAR DAY
-- ============================================================
SELECT AttendanceID, ChildFirstName, ChildLastName, DropOffTime, PickUpTime, Status, StaffUsername
FROM attendancerecord
WHERE DATE(DropOffTime) = '2026-10-19'
ORDER BY DropOffTime;

-- ============================================================
-- 16. ADD A PAYMENT RECORD FOR A CHILD
-- ============================================================
INSERT INTO paymentrecords (ChildFirstName, ChildLastName, AmountDue, DueDate)
VALUES ('Emma', 'Doe', 250.00, '2026-11-01');

-- ============================================================
-- 17. MODIFY THE PAYMENT RECORD WHEN A PAYMENT IS MADE
-- ============================================================
UPDATE paymentrecords
SET AmountPaid = 275.00, Status = 'Paid', PaidAt = NOW()
WHERE PaymentID = 3;

-- ============================================================
-- 18. VIEW PAYMENT RECORDS FOR A CHILD (Emma Doe)
-- ============================================================
SELECT PaymentID, ChildFirstName, ChildLastName, AmountDue, AmountPaid, DueDate,
       (AmountDue - AmountPaid) AS Balance, Status, RecordedAt, PaidAt
FROM paymentrecords
WHERE ChildFirstName = 'Emma' AND ChildLastName = 'Doe'
ORDER BY RecordedAt;