import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { logout } from "../api/session";
import { useApiData } from "../api/useApiData";


export const AdministratorOptions = () => {

    //number of user requests waiting in each queue
    const { data: counts } = useApiData(async () => {
        const [add, remove] = await Promise.all([api.userRequests.getQueue("Add"), api.userRequests.getQueue("Removal")]);
        return { add: add.length, remove: remove.length };
    }, []);
    const userAddRequests = counts?.add ?? "…";
    const userRemoveRequests = counts?.remove ?? "…";
    const navigate = useNavigate();
    const [showLogoutDialog, setShowLogoutDialog] = useState(false);

    async function handleLogout() {
        await logout();
        navigate("/");
    }
    
    

    return(
        <>
            <nav className="administrator-menu" aria-label="Administrator options">
            <button className="administrator-menu-button" type="button" onClick={() => navigate("/add-requests")}>
                <span className="administrator-request-count" aria-label={`${userAddRequests} requests in queue`}>
                    {userAddRequests}
                </span>
                <span>View Requests to Add Users</span>
            </button>
            <button className="administrator-menu-button" type="button" onClick={() => navigate("/user-search")}>
                View User Profiles
            </button>
             <button className="administrator-menu-button" type="button" onClick={() => navigate("/delete-requests")}>
                <span className="administrator-request-count" aria-label={`${userRemoveRequests} requests in queue`}>
                    {userRemoveRequests}
                </span>
                <span>View Requests to Remove Users</span>
            </button>
            <button className="administrator-menu-button" type="button" onClick={() => setShowLogoutDialog(true)}>
                <span>Log out</span>
            </button>
            </nav>
            {showLogoutDialog && (
                <div className="logout-dialog-backdrop">
                    <section className="logout-dialog" role="dialog" aria-modal="true" aria-labelledby="dashboard-logout-dialog-title">
                        <button className="logout-dialog-close" type="button" aria-label="Close logout dialog" onClick={() => setShowLogoutDialog(false)}>X</button>
                        <p className="eyebrow">Sign out</p>
                        <h2 id="dashboard-logout-dialog-title">Log out of Smart Children?</h2>
                        <p>Your current session will end, and you will return to the sign-in page.</p>
                        <div className="logout-dialog-actions">
                            <button className="cancel-button" type="button" onClick={() => setShowLogoutDialog(false)}>Cancel</button>
                            <button className="login-button" type="button" onClick={handleLogout}>Log out</button>
                        </div>
                    </section>
                </div>
            )}
        </>
    );
};