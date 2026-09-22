import { useNavigate } from "react-router-dom";


export const AdministratorOptions = () => {

    //variable set to 3 for frontend example, will change once backend is implemented
    const userAddRequests = 3;
    const userRemoveRequests = 1;
    const navigate = useNavigate();
    
    

    return(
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
            <button className="administrator-menu-button" type="button" onClick={() => navigate("/")}>
                <span>Log out</span>
            </button>
        </nav>
    );
};