//functions as dashboard for administrator, needs finishing details like better text styling and possibly background colors

import { useState } from "react";
import { AdministratorOptions } from "../components/AdministratorOptions";
import NavigationBar from "../components/NavigationBar";
function AdministratorPage() {

  return (
    <main className="administrator-page">
      <NavigationBar />
      <p className="eyebrow">Smart Children</p>
      <h1 className = "admin-main-text">Administrator Dashboard</h1>
      <p>You are signed in and ready to manage the center.</p>
      <AdministratorOptions></AdministratorOptions>
    </main>
  );
}

export default AdministratorPage;