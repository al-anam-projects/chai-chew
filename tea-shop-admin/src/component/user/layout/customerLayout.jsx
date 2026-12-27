import { Outlet } from "react-router-dom";

import CustomerTopBar from "../Topbar/topBar";
import CustomerBottomBar from "../bottom/bottombar";
import FloatingCustomerAI from "../FloatingAi/ai";

import styles from "./customerLayout.module.css";

const CustomerLayout = () => {
    return (
        <div className={styles.customerLayout}>
            <CustomerTopBar />

            <main className={styles.customerContent}>
                <Outlet />
            </main>

            <CustomerBottomBar />

            <FloatingCustomerAI />
        </div>
    );
};

export default CustomerLayout;