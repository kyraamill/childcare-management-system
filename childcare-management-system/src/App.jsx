
import { BrowserRouter, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/login-page";
import AdministratorPage from "./pages/administrator-page";
import AddRequestPage from "./pages/add-requests-page";
import DeleteRequestPage from "./pages/delete-requests-page";
import UserSearch from "./components/UserSreach";
import StaffPage from "./pages/staff-page";
import StaffAdmittanceReviewPage from "./pages/staff-admittance-review-page";
import StaffRemoveRequestsPage from "./pages/staff-remove-requests-page";
import StaffAttendancePage from "./pages/staff-attendance-page";
import StaffPaymentsPage from "./pages/staff-payments-page";
import StaffChildSearch from "./components/StaffChildSearch";
import CaretakerPage from "./pages/caretaker-page";
import ChildProfilesPage from "./pages/child-profiles-page";
import ChildRequestsPage from "./pages/child-requests-page";
import CaretakerPaymentsPage from "./pages/caretaker-payments-page";
import CaretakerAttendancePage from "./pages/caretaker-attendance-page";

//uses Router to navigate between pages
//after making a new page, add the route here for it to be recognized
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/administrator" element={<AdministratorPage />} />
        <Route path = "/add-requests" element={<AddRequestPage/>}></Route>
        <Route path = "/delete-requests" element={<DeleteRequestPage/>}></Route>
        <Route path="/user-search" element={<UserSearch />} />
        <Route path="/staff" element={<StaffPage />} />
        <Route path="/staff/admittance-review" element={<StaffAdmittanceReviewPage />} />
        <Route path="/staff/remove-requests" element={<StaffRemoveRequestsPage />} />
        <Route path="/staff/attendance" element={<StaffAttendancePage />} />
        <Route path="/staff/payments" element={<StaffPaymentsPage />} />
        <Route path="/staff/children" element={<StaffChildSearch />} />
        <Route path="/caretaker" element={<CaretakerPage />} />
        <Route path="/caretaker/children-profiles" element={<ChildProfilesPage />} />
        <Route path="/caretaker/child-requests" element={<ChildRequestsPage />} />
        <Route path="/caretaker/payments" element={<CaretakerPaymentsPage />} />
        <Route path="/caretaker/attendance" element={<CaretakerAttendancePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App
