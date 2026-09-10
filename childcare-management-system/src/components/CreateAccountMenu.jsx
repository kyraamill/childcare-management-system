import { useState } from "react";
import { Button, Modal } from "react-bootstrap";

//change password button is located here

export const CreateAccountMenu = ({ showCreateAccount = true, showChangePassword = false }) => {
    const [show, setShow] = useState(false);
    const [changePassword, setChangePassword] = useState(false);
    const [accountCreated, setAccountCreated] = useState(false);
    const [passwordChanged, setPasswordChanged] = useState(false);
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");

    function handleClose() {
        setShow(false);
        setFirstName("");
        setLastName("");
    }

    function handleSubmit(event) {
        event.preventDefault();
        handleClose();
        setAccountCreated(true);
    }

    function handleAccountCreatedClose() {
        setAccountCreated(false);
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
                    <button className="create-account-button" type="button" onClick={() => setShow(true)}>
                        Create Account
                    </button>
                )}
                {showChangePassword && (
                    <button className="change-password-button" type="button" onClick={() => setChangePassword(true)}>
                        Change Password
                    </button>
                )}
            </nav>
            <Modal show={show} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Create User Account</Modal.Title>
                </Modal.Header>
                <form id="create-account-form" className="create-account-form" onSubmit={handleSubmit}>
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
                    </Modal.Body>
                </form>
                <Modal.Footer>
                    <Button className="login-button" type="submit" form="create-account-form">
                        Create Account
                    </Button>
                    <Button className='cancel-button' type="button" onClick={handleClose}>
                        Cancel
                    </Button>
                </Modal.Footer>
            </Modal>
            <Modal show={accountCreated} onHide={handleAccountCreatedClose} centered>
                <Modal.Header>
                    <Modal.Title>Account Created</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p><strong>Save this for future use!</strong></p>
                    <p><strong>Username: </strong>placeholder</p>
                    <p><strong>Randomly Generated Password:</strong> placeholder</p>
                </Modal.Body>
                <Modal.Footer>
                    <Button className = "login-button" type="button" onClick={handleAccountCreatedClose}>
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
                <Modal.Footer>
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