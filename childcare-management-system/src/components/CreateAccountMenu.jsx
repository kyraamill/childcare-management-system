import { useState } from "react";
import { Button, Modal } from "react-bootstrap";

//change password button is located here

export const CreateAccountMenu = ({ showCreateAccount = true, showChangePassword = false }) => {
    const [show, setShow] = useState(false);
    const [changePassword, setChangePassword] = useState(false);
    const [requestSubmitted, setRequestSubmitted] = useState(false);
    const [passwordChanged, setPasswordChanged] = useState(false);
    const [accountType, setAccountType] = useState("staff member");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [mailingAddress, setMailingAddress] = useState("");
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");

    function handleClose() {
        setShow(false);
        setAccountType("staff member");
        setFirstName("");
        setLastName("");
        setEmail("");
        setPhoneNumber("");
        setMailingAddress("");
    }

    function handleSubmit(event) {
        event.preventDefault();
        handleClose();
        setRequestSubmitted(true);
    }

    function handleRequestSubmittedClose() {
        setRequestSubmitted(false);
    }

    function handleChangePasswordClose() {
        setChangePassword(false);
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setPasswordError("");
    }

    function handleChangePasswordSubmit(event) {
        event.preventDefault();
        if (newPassword !== confirmPassword) {
            setPasswordError("New password and confirmation must match.");
            return;
        }
        handleChangePasswordClose();
        setPasswordChanged(true);
    }

    function handlePasswordChangedClose() {
        setPasswordChanged(false);
    }

    return (
        <>
            <nav className="account-actions" aria-label="Account actions">
                {showCreateAccount && (
                    <>
                        <p className="account-request-prompt">Don't have a log in yet? Request an account below.</p>
                        <button className="create-account-button" type="button" onClick={() => setShow(true)}>
                            Request Account
                        </button>
                    </>
                )}
                {showChangePassword && (
                    <button className="change-password-button" type="button" onClick={() => setChangePassword(true)}>
                        Change Password
                    </button>
                )}
            </nav>
            <Modal show={show} onHide={handleClose} dialogClassName="request-account-modal">
                <Modal.Header closeButton>
                    <div className="account-type-selector">
                        <Modal.Title>Request an Account</Modal.Title>
                        <label htmlFor="account-type">Account type</label>
                        <select
                            id="account-type"
                            name="accountType"
                            form="account-request-form"
                            value={accountType}
                            onChange={(event) => setAccountType(event.target.value)}
                            required
                        >
                            <option value="staff member">Staff member</option>
                            <option value="caretaker">Caretaker</option>
                        </select>
                    </div>
                </Modal.Header>
                <form id="account-request-form" className="create-account-form" onSubmit={handleSubmit}>
                    <Modal.Body>
                        <label htmlFor="first-name">First name</label>
                        <input
                            id="first-name"
                            name="firstName"
                            type="text"
                            value={firstName}
                            onChange={(event) => setFirstName(event.target.value)}
                            autoComplete="given-name"
                            required
                        />

                        <label htmlFor="last-name">Last name</label>
                        <input
                            id="last-name"
                            name="lastName"
                            type="text"
                            value={lastName}
                            onChange={(event) => setLastName(event.target.value)}
                            autoComplete="family-name"
                            required
                        />

                        <label htmlFor="email-address">Email address</label>
                        <input
                            id="email-address"
                            name="email"
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            autoComplete="email"
                            required
                        />

                        <label htmlFor="phone-number">Phone number</label>
                        <input
                            id="phone-number"
                            name="phoneNumber"
                            type="tel"
                            value={phoneNumber}
                            onChange={(event) => setPhoneNumber(event.target.value)}
                            autoComplete="tel"
                            required
                        />

                        {accountType === "caretaker" && (
                            <>
                                <label htmlFor="mailing-address">Mailing address</label>
                                <input
                                    id="mailing-address"
                                    name="mailingAddress"
                                    type="text"
                                    value={mailingAddress}
                                    onChange={(event) => setMailingAddress(event.target.value)}
                                    autoComplete="street-address"
                                    required
                                />
                            </>
                        )}
                    </Modal.Body>
                </form>
                <Modal.Footer className="request-account-footer">
                    <Button className="login-button" type="submit" form="account-request-form">
                        Submit Request
                    </Button>
                    <Button className='cancel-button' type="button" onClick={handleClose}>
                        Cancel
                    </Button>
                </Modal.Footer>
            </Modal>
            <Modal show={requestSubmitted} onHide={handleRequestSubmittedClose} centered>
                <Modal.Header>
                    <Modal.Title>Request Submitted</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p>Your account request has been submitted for review.</p>
                </Modal.Body>
                <Modal.Footer>
                    <Button className = "login-button" type="button" onClick={handleRequestSubmittedClose}>
                        Done
                    </Button>
                </Modal.Footer>
            </Modal>
            <Modal show={changePassword} onHide={handleChangePasswordClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Change Password</Modal.Title>
                </Modal.Header>
                <form id="change-password-form" className="create-account-form change-password-form" onSubmit={handleChangePasswordSubmit}>
                    <Modal.Body>
                        <label htmlFor="old-password">Old password</label>
                        <input
                            id="old-password"
                            name="oldPassword"
                            type="password"
                            value={oldPassword}
                            onChange={(event) => setOldPassword(event.target.value)}
                            autoComplete="current-password"
                            required
                        />

                        <label htmlFor="new-password">New password</label>
                        <input
                            id="new-password"
                            name="newPassword"
                            type="password"
                            value={newPassword}
                            onChange={(event) => {
                                setNewPassword(event.target.value);
                                setPasswordError("");
                            }}
                            autoComplete="new-password"
                            required
                        />

                        <label htmlFor="confirm-password">Confirm new password</label>
                        <input
                            id="confirm-password"
                            name="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={(event) => {
                                setConfirmPassword(event.target.value);
                                setPasswordError("");
                            }}
                            autoComplete="new-password"
                            aria-invalid={Boolean(passwordError)}
                            aria-describedby={passwordError ? "password-error" : undefined}
                            required
                        />
                        {passwordError && <p id="password-error" className="field-error">{passwordError}</p>}
                    </Modal.Body>
                </form>
                <Modal.Footer className="change-password-footer">
                    <Button className="login-button" type="submit" form="change-password-form">
                        Change Password
                    </Button>
                    <Button className="cancel-button" type="button" onClick={handleChangePasswordClose}>
                        Cancel
                    </Button>
                </Modal.Footer>
            </Modal>
            <Modal show={passwordChanged} onHide={handlePasswordChangedClose} centered>
                <Modal.Header>
                    <Modal.Title>Password Changed</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p><strong>Password changed.</strong></p>
                </Modal.Body>
                <Modal.Footer>
                    <Button className="login-button" type="button" onClick={handlePasswordChangedClose}>
                        Done
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};