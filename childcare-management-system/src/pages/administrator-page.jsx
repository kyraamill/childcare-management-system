//functions as dashboard for administrator, needs finishing details like better text styling and possibly background colors

import { AdministratorOptions } from "../components/AdministratorOptions";
import { CreateAccountMenu } from "../components/CreateAccountMenu";
import NavigationBar from "../components/NavigationBar";
function AdministratorPage() {

  return (
    <main className="administrator-page">
      <NavigationBar />
      <p className="eyebrow">Smart Children</p>
      <h1 className = "admin-main-text">Administrator Dashboard</h1>
      <p>You are signed in and ready to manage the center.</p>
      <AdministratorOptions></AdministratorOptions>
      <CreateAccountMenu showCreateAccount={false} showChangePassword />
    </main>
  );
}

export default AdministratorPage;