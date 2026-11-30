package childmanagement;

import java.time.LocalDateTime;

public class Payment {
    private int paymentID;
    private String childFirstName;
    private String childLastName;
    private double amountDue;
    private double amountPaid;
    /** e.g. "Pending", "Partial", "Paid". Overdue is not a status: it is worked out from dueDate. */
    private String status;
    private LocalDateTime recordedAt;
    private LocalDateTime paidAt;
    /** When the bill must be paid by; null if it has no due date. */
    private LocalDateTime dueDate;

    /** For a new payment record. paymentID is assigned by the database when the payment is stored. */
    public Payment(String childFirstName, String childLastName, double amountDue) {
        this(0, childFirstName, childLastName, amountDue, 0.0, "Pending", LocalDateTime.now(), null, null);
    }

    public Payment(int paymentID, String childFirstName, String childLastName, double amountDue,
                   double amountPaid, String status, LocalDateTime recordedAt, LocalDateTime paidAt,
                   LocalDateTime dueDate) {
        this.paymentID = paymentID;
        this.childFirstName = childFirstName;
        this.childLastName = childLastName;
        this.amountDue = amountDue;
        this.amountPaid = amountPaid;
        this.status = status;
        this.recordedAt = recordedAt;
        this.paidAt = paidAt;
        this.dueDate = dueDate;
    }

    public int getPaymentID() { return paymentID; }
    public String getChildFirstName() { return childFirstName; }
    public String getChildLastName() { return childLastName; }
    public double getAmountDue() { return amountDue; }
    public double getAmountPaid() { return amountPaid; }
    public String getStatus() { return status; }
    public LocalDateTime getRecordedAt() { return recordedAt; }
    public LocalDateTime getPaidAt() { return paidAt; }
    public LocalDateTime getDueDate() { return dueDate; }

    /** True when money is still owed and the due date has passed. */
    public boolean isOverdue() {
        long owedCents = Math.round((amountDue - amountPaid) * 100);
        return owedCents > 0 && dueDate != null && dueDate.isBefore(LocalDateTime.now());
    }

    void setPaymentID(int paymentID) { this.paymentID = paymentID; }
    public void setAmountDue(double amountDue) { this.amountDue = amountDue; }
    public void setDueDate(LocalDateTime dueDate) { this.dueDate = dueDate; }

    /**
     * Invoked when a user makes a payment on a payment record. Adds to amountPaid
     * only if the new total is less than or equal to amountDue.
     *
     * @throws IllegalArgumentException if the amount is not positive or the total would exceed amountDue
     */
    public void updateAmountPaid(double additionalAmountPaid) {
        if (additionalAmountPaid <= 0) {
            throw new IllegalArgumentException("Payment amount must be greater than zero.");
        }
        // Compare in cents to avoid floating point rounding problems.
        long newTotalCents = Math.round((amountPaid + additionalAmountPaid) * 100);
        long dueCents = Math.round(amountDue * 100);
        if (newTotalCents > dueCents) {
            throw new IllegalArgumentException("Payment would exceed the amount due.");
        }
        this.amountPaid = newTotalCents / 100.0;
    }

    /** Invoked when a payment is changed to partial, paid, or overdue status. */
    public void updateStatus(String newStatus) {
        this.status = newStatus;
    }

    /** Invoked when a payment is made, to record the date and time of payment. */
    public void updatePaidAt(LocalDateTime dateTime) {
        this.paidAt = dateTime;
    }
}
