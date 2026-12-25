
import { useState } from "react";
import {
    ShoppingBag,
    IndianRupee,
    Users,
    TrendingUp,
    ArrowUpRight,
    ArrowDownRight,
    Coffee,
    Clock,
    CheckCircle,
    ChefHat,
    Package,
    CalendarDays,
    Plus,
    MoreHorizontal
} from "lucide-react";

import styles from "./Dashboard.module.css";

const Dashboard = () => {

    const [period, setPeriod] = useState("7 Days");

    const stats = [
        {
            title: "Today's Sales",
            value: "₹8,450",
            change: "+12.5%",
            positive: true,
            icon: IndianRupee,
            color: "green"
        },
        {
            title: "Total Orders",
            value: "124",
            change: "+8.2%",
            positive: true,
            icon: ShoppingBag,
            color: "blue"
        },
        {
            title: "Total Customers",
            value: "86",
            change: "+5.4%",
            positive: true,
            icon: Users,
            color: "purple"
        },
        {
            title: "Today's Profit",
            value: "₹3,240",
            change: "-2.1%",
            positive: false,
            icon: TrendingUp,
            color: "orange"
        }
    ];

    const salesData = [
        { day: "Mon", sales: 45 },
        { day: "Tue", sales: 65 },
        { day: "Wed", sales: 52 },
        { day: "Thu", sales: 80 },
        { day: "Fri", sales: 60 },
        { day: "Sat", sales: 95 },
        { day: "Sun", sales: 72 }
    ];

    const orders = [
        {
            id: "#CC1024",
            customer: "Arun Kumar",
            items: "2 items",
            amount: "₹120",
            time: "10:42 AM",
            status: "Preparing"
        },
        {
            id: "#CC1023",
            customer: "Rahul",
            items: "3 items",
            amount: "₹185",
            time: "10:35 AM",
            status: "Ready"
        },
        {
            id: "#CC1022",
            customer: "Walk-in Customer",
            items: "1 item",
            amount: "₹25",
            time: "10:28 AM",
            status: "Completed"
        },
        {
            id: "#CC1021",
            customer: "Mohammed",
            items: "4 items",
            amount: "₹240",
            time: "10:15 AM",
            status: "Pending"
        },
        {
            id: "#CC1020",
            customer: "Suresh",
            items: "2 items",
            amount: "₹90",
            time: "10:05 AM",
            status: "Completed"
        }
    ];

    const popularProducts = [
        {
            name: "Regular Tea",
            category: "Tea",
            sold: 145,
            revenue: "₹3,625",
            icon: "☕"
        },
        {
            name: "Ginger Tea",
            category: "Tea",
            sold: 98,
            revenue: "₹2,940",
            icon: "🫖"
        },
        {
            name: "Coffee",
            category: "Coffee",
            sold: 76,
            revenue: "₹2,280",
            icon: "☕"
        },
        {
            name: "Samosa",
            category: "Snacks",
            sold: 64,
            revenue: "₹1,280",
            icon: "🥟"
        }
    ];

    const maxSales = Math.max(...salesData.map(item => item.sales));

    return (
        <div className={styles.dashboard}>

            {/* PAGE HEADER */}
            <div className={styles.pageHeader}>
                <div>
                    <h1>Dashboard</h1>
                    <p>Welcome back! Here's what's happening at your shop today.</p>
                </div>

                <div className={styles.headerActions}>
                    <div className={styles.dateBox}>
                        <CalendarDays size={17} />
                        <span>{new Date().toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric"
                        })}</span>
                    </div>

                    <button className={styles.primaryButton}>
                        <Plus size={17} />
                        New Order
                    </button>
                </div>
            </div>

            {/* STAT CARDS */}
            <div className={styles.statsGrid}>
                {stats.map((stat, index) => {
                    const Icon = stat.icon;

                    return (
                        <div className={styles.statCard} key={index}>
                            <div className={styles.statTop}>
                                <div className={`${styles.statIcon} ${styles[stat.color]}`}>
                                    <Icon size={21} />
                                </div>

                                <span className={`${styles.change} ${stat.positive ? styles.positive : styles.negative}`}>
                                    {stat.positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                                    {stat.change}
                                </span>
                            </div>

                            <p className={styles.statTitle}>{stat.title}</p>
                            <h2>{stat.value}</h2>
                            <span className={styles.statFooter}>Compared to last period</span>
                        </div>
                    );
                })}
            </div>

            {/* CHART AND ORDER SUMMARY */}
            <div className={styles.mainGrid}>

                {/* SALES CHART */}
                <section className={styles.panel}>
                    <div className={styles.panelHeader}>
                        <div>
                            <h2>Sales Overview</h2>
                            <p>Your shop's sales performance</p>
                        </div>

                        <select
                            value={period}
                            onChange={(e) => setPeriod(e.target.value)}
                            className={styles.periodSelect}
                        >
                            <option>7 Days</option>
                            <option>30 Days</option>
                            <option>90 Days</option>
                        </select>
                    </div>

                    <div className={styles.chartSummary}>
                        <h2>₹32,450</h2>
                        <span><TrendingUp size={15} /> 12.5% this week</span>
                    </div>

                    <div className={styles.chart}>
                        {salesData.map((item, index) => (
                            <div className={styles.chartColumn} key={index}>
                                <div className={styles.barWrapper}>
                                    <div
                                        className={styles.bar}
                                        style={{ height: `${(item.sales / maxSales) * 100}%` }}
                                        title={`₹${item.sales * 100}`}
                                    />
                                </div>
                                <span>{item.day}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ORDER STATUS */}
                <section className={styles.panel}>
                    <div className={styles.panelHeader}>
                        <div>
                            <h2>Order Summary</h2>
                            <p>Today's order status</p>
                        </div>
                        <MoreHorizontal size={21} className={styles.moreIcon} />
                    </div>

                    <div className={styles.orderSummary}>
                        <div className={styles.orderSummaryItem}>
                            <div className={styles.orderSummaryIcon}>
                                <Clock size={19} />
                            </div>
                            <div>
                                <h3>18</h3>
                                <p>Pending</p>
                            </div>
                        </div>

                        <div className={styles.orderSummaryItem}>
                            <div className={styles.orderSummaryIcon}>
                                <ChefHat size={19} />
                            </div>
                            <div>
                                <h3>12</h3>
                                <p>Preparing</p>
                            </div>
                        </div>

                        <div className={styles.orderSummaryItem}>
                            <div className={styles.orderSummaryIcon}>
                                <Coffee size={19} />
                            </div>
                            <div>
                                <h3>8</h3>
                                <p>Ready</p>
                            </div>
                        </div>

                        <div className={styles.orderSummaryItem}>
                            <div className={styles.orderSummaryIcon}>
                                <CheckCircle size={19} />
                            </div>
                            <div>
                                <h3>86</h3>
                                <p>Completed</p>
                            </div>
                        </div>
                    </div>

                    <div className={styles.orderProgress}>
                        <div className={styles.progressHeader}>
                            <span>Order completion</span>
                            <strong>69%</strong>
                        </div>
                        <div className={styles.progressTrack}>
                            <div className={styles.progressFill} />
                        </div>
                    </div>
                </section>
            </div>

            {/* RECENT ORDERS AND POPULAR PRODUCTS */}
            <div className={styles.bottomGrid}>

                {/* RECENT ORDERS */}
                <section className={styles.panel}>
                    <div className={styles.panelHeader}>
                        <div>
                            <h2>Recent Orders</h2>
                            <p>Latest orders received from customers</p>
                        </div>

                        <button className={styles.viewButton}>
                            View All
                        </button>
                    </div>

                    <div className={styles.tableWrapper}>
                        <table className={styles.ordersTable}>
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Amount</th>
                                    <th>Time</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {orders.map((order, index) => (
                                    <tr key={index}>
                                        <td className={styles.orderId}>{order.id}</td>
                                        <td>
                                            <div className={styles.customerCell}>
                                                <strong>{order.customer}</strong>
                                                <span>{order.items}</span>
                                            </div>
                                        </td>
                                        <td className={styles.amount}>{order.amount}</td>
                                        <td className={styles.time}>{order.time}</td>
                                        <td>
                                            <span className={`${styles.status} ${styles[order.status.toLowerCase()]}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* POPULAR PRODUCTS */}
                <section className={styles.panel}>
                    <div className={styles.panelHeader}>
                        <div>
                            <h2>Popular Products</h2>
                            <p>Best-selling menu items</p>
                        </div>
                        <Package size={20} className={styles.moreIcon} />
                    </div>

                    <div className={styles.productsList}>
                        {popularProducts.map((product, index) => (
                            <div className={styles.productItem} key={index}>
                                <div className={styles.productEmoji}>
                                    {product.icon}
                                </div>

                                <div className={styles.productInfo}>
                                    <strong>{product.name}</strong>
                                    <span>{product.category} · {product.sold} sold</span>
                                </div>

                                <strong className={styles.productRevenue}>
                                    {product.revenue}
                                </strong>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <div className={styles.dashboardFooter}>
                <span>Chai Chew Admin Dashboard</span>
                <span>Business overview</span>
            </div>

        </div>
    );
};

export default Dashboard;

