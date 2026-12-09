import { useState } from "react";
import { usStateAbbreviations } from "../data/us-states";
import { Button, Modal } from "react-bootstrap";
import { api } from "../api";

//required = the user is still on a temporary password and must change it before using the site:
//the dialog can't be dismissed, "Cancel" becomes "Log Out" (onClose), and onChanged runs after success.
//currentPassword = the temporary password they just logged in with, so they don't have to type it again.
export function ChangePasswordDialog({ show, onClose, required = false, currentPassword = "", onChanged }) {
    const [oldPassword, setOldPassword] = useState(currentPassword);
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [passwordChanged, setPasswordChanged] = useState(false);

    function handleClose() {
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setPasswordError("");
        onClose();
    }

    //the backend checks the old password and saves the new one (hashed)
    async function handleSubmit(event) {
        event.preventDefault();
        if (newPassword.length < 6 || !/[A-Z]/.test(newPassword)
            || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword)) {
            setPasswordError("New password must be at least 6 characters and include an uppercase letter, a lowercase letter, and a number.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError("New password and confirmation must match.");
            return;
        }
        try {
            await api.accounts.changePassword(oldPassword, newPassword);
        } catch (error) {
            setPasswordError(error.message);
            return;
        }
        if (required) {
            onChanged?.();
            return;
        }
        handleClose();
        setPasswordChanged(true);
    }

    function handlePasswordChangedClose() {
        setPasswordChanged(false);
    }

    return (
        <>
            <Modal show={show} onHide={handleClose} backdrop={required ? "static" : true} keyboard={!required}>
                <Modal.Header closeButton={!required}>
                    <Modal.Title>{required ? "Choose a New Password" : "Change Password"}</Modal.Title>
                </Modal.Header>
                <form id="change-password-form" className="create-account-form change-password-form" onSubmit={handleSubmit}>
                    <Modal.Body>
                        {required && <p>You signed in with a temporary password. Please choose your own password to continue.</p>}
                        {!(required && currentPassword) && (
                            <>
                                <label htmlFor="old-password">{required ? "Temporary password" : "Old password"}</label>
                                <input
                                    id="old-password"
                                    name="oldPassword"
                                    type="password"
                                    value={oldPassword}
                                    onChange={(event) => setOldPassword(event.target.value)}
                                    autoComplete="current-password"
                                    required
                                />
                            </>
                        )}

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
                            minLength={6}
                            aria-invalid={Boolean(passwordError)}
                            aria-describedby={passwordError ? "password-error" : "new-password-requirements"}
                            required
                        />
                        <p id="new-password-requirements">At least 6 characters, including an uppercase letter, a lowercase letter, and a number.</p>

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
                    <Button className="cancel-button" type="button" onClick={handleClose}>
                        {required ? "Log Out" : "Cancel"}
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
}

//change password button is located here

export const CreateAccountMenu = ({ showCreateAccount = true, showChangePassword = false }) => {
    const [show, setShow] = useState(false);
    const [changePassword, setChangePassword] = useState(false);
    const [requestSubmitted, setRequestSubmitted] = useState(false);
    const [accountType, setAccountType] = useState("staff member");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const emptyAddress = {
        addressLine1: "",
        addressLine2: "",
        city: "",
        state: "",
        zipcode: "",
    };
    const [mailingAddress, setMailingAddress] = useState(emptyAddress);
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [requestError, setRequestError] = useState("");

    function updateAddressField(fieldName, value) {
        setMailingAddress((currentAddress) => ({
            ...currentAddress,
            [fieldName]: value,
        }));
    }

    function handleClose() {
        setShow(false);
        setAccountType("staff member");
        setFirstName("");
        setLastName("");
        setEmail("");
        setPhoneNumber("");
        setMailingAddress(emptyAddress);
        setRequestError("");
    }

    //saves the request to the userrequests queue for the administrator to review
    async function handleSubmit(event) {
        event.preventDefault();
        const isCaretaker = accountType === "caretaker";
        try {
            await api.userRequests.submit({
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim(),
                phone: phoneNumber.replace(/\D/g, ""),
                ...(isCaretaker ? {
                    addressLine1: mailingAddress.addressLine1.trim(),
                    addressLine2: mailingAddress.addressLine2.trim() || null,
                    city: mailingAddress.city.trim(),
                    state: mailingAddress.state,
                    zipCode: mailingAddress.zipcode.trim(),
                } : {}),
                accountType: isCaretaker ? "Caretaker" : "Staff", //values stored in userrequests.AccountType
                requestType: "Add",
            });
        } catch (error) {
            setRequestError(error.message.includes("Duplicate")
                ? "A request for this name is already waiting for review."
                : error.message);
            return;
        }
        handleClose();
        setRequestSubmitted(true);
    }

    function handleRequestSubmittedClose() {
        setRequestSubmitted(false);
    }

    function handleChangePasswordClose() {
        setChangePassword(false);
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
                            <option value="staff member">Staff Member</option>
                            <option value="caretaker">Caretaker</option>
                        </select>
                    </div>
                </Modal.Header>
                <form id="account-request-form" className="create-account-form" onSubmit={handleSubmit}>
                    <Modal.Body>
                        <div className="form-field">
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
                        </div>

                        <div className="form-field">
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
                        </div>

                        <div className="form-field full-width">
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
                        </div>

                        <div className="form-field full-width">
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
                        </div>

                        {accountType === "caretaker" && (
                            <>
                                <div className="form-field full-width">
                                    <label htmlFor="address-line-1">Address line 1</label>
                                    <input
                                        id="address-line-1"
                                        name="addressLine1"
                                        type="text"
                                        value={mailingAddress.addressLine1}
                                        onChange={(event) => updateAddressField("addressLine1", event.target.value)}
                                        autoComplete="address-line1"
                                        required
                                    />
                                </div>

                                <div className="form-field full-width">
                                    <label htmlFor="address-line-2">Address line 2</label>
                                    <input
                                        id="address-line-2"
                                        name="addressLine2"
                                        type="text"
                                        value={mailingAddress.addressLine2}
                                        onChange={(event) => updateAddressField("addressLine2", event.target.value)}
                                        autoComplete="address-line2"
                                    />
                                </div>

                                <div className="form-field">
                                    <label htmlFor="city">City</label>
                                    <input
                                        id="city"
                                        name="city"
                                        type="text"
                                        value={mailingAddress.city}
                                        onChange={(event) => updateAddressField("city", event.target.value)}
                                        autoComplete="address-level2"
                                        required
                                    />
                                </div>

                                <div className="form-field">
                                    <label htmlFor="state">State</label>
                                    <select
                                        id="state"
                                        name="state"
                                        value={mailingAddress.state}
                                        onChange={(event) => updateAddressField("state", event.target.value)}
                                        autoComplete="address-level1"
                                        required
                                    >
                                        <option value="">Select state</option>
                                        {usStateAbbreviations.map((state) => <option key={state} value={state}>{state}</option>)}
                                    </select>
                                </div>

                                <div className="form-field full-width">
                                    <label htmlFor="zipcode">Zipcode</label>
                                    <input
                                        id="zipcode"
                                        name="zipcode"
                                        type="text"
                                        value={mailingAddress.zipcode}
                                        onChange={(event) => updateAddressField("zipcode", event.target.value)}
                                        autoComplete="postal-code"
                                        required
                                    />
                                </div>
                            </>
                        )}
                        {requestError && <p className="field-error full-width" role="alert">{requestError}</p>}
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
            <ChangePasswordDialog show={changePassword} onClose={handleChangePasswordClose} />
        </>
    );
};