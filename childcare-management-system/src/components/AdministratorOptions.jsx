import { useState } from "react";


export const AdministratorOptions = () => {

    //variable set to 3 for frontend example, will change once backend is implemented
    const userRequests = 3;

    

    return(
        <nav className="administrator-menu" aria-label="Administrator options">
            <button className="administrator-menu-button" type="button">
                <span className="administrator-request-count" aria-label={`${userRequests} requests in queue`}>
                    {userRequests}
                </span>
                <span>View Requests to Add Users</span>
            </button>
            <button className="administrator-menu-button" type="button">
                View User Profiles
            </button>
        </nav>
    );
};