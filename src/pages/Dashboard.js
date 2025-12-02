import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
    Layout,
    Menu,
    Card,
    List,
    Avatar,
    Divider,
    Spin,
    Skeleton,
    Button
} from "antd";
import { MenuOutlined } from "@ant-design/icons";
import { useAppContext } from "../context/AppContext";
const { Header, Sider, Content } = Layout;


export async function getServerSideProps() {
    const resUsers = await fetch("https://dummyjson.com/users");
    const usersData = await resUsers.json();

    const resDept = await fetch("https://dummyjson.com/products/categories");
    const departments = await resDept.json();

    return {
        props: {
            totalEmployees: usersData.total,
            departments,
        },
    };
}

export default function Dashboard({ totalEmployees, departments }) {
    const [Open, setOpen] = useState(false);
    const { theme, toggleTheme } = useAppContext();


    const [randomEmployee, setRandomEmployee] = useState(null);
    const [loadingRandom, setLoadingRandom] = useState(true);
    const [Totall, setTotall] = useState(totalEmployees)

    useEffect(() => {
        async function fetchRandomEmployee() {
            setLoadingRandom(true);
            const randomId = Math.floor(Math.random() * 100) + 1;
            const res = await fetch(`https://dummyjson.com/users/${randomId}`);
            const data = await res.json();

            setRandomEmployee(data);
            setLoadingRandom(false);
        }

        fetchRandomEmployee();
    }, []);

    return (
        <>
            <Layout>
                <Sider
                    collapsed={!Open}
                    style={{ height: "270vh", backgroundColor: "black", color: "white" }}
                >
                    <Menu
                        mode="inline"
                        theme="dark"
                        style={{
                            padding: "40px",
                            backgroundColor: "black",
                            color: "white",
                            marginTop: "30px",
                        }}
                    >
                        <Menu.Item>
                            <Link href="/">Home</Link>
                        </Menu.Item>

                        <Menu.Item>
                            <Link href="/dashboard">Dashboard</Link>
                        </Menu.Item>
                    </Menu>
                </Sider>

                <Layout>
                    <Header style={{
                        backgroundColor: theme === "dark" ? "#020617" : "black",
                        color: "white",
                        transition: "0.4s",
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "30px" }}>
                            <MenuOutlined
                                onClick={() => setOpen(!Open)}
                                style={{ fontSize: "30px", marginTop: "-30px" }}
                            />
                            <p style={{ fontSize: "40px" }}>ABBYCIHUY</p>

                            <Button
                                onClick={toggleTheme}
                                style={{ marginLeft: "550px", marginTop: "-30px", color: "black", }}
                            >
                                {theme === "dark" ? "Light" : "Dark"}
                            </Button>
                        </div>
                    </Header>

                    <Content style={{
                        padding: "50px", backgroundColor: theme === "dark" ? "#020617" : "white",
                        color: theme === "dark" ? "white" : "black",
                        transition: "0.4s",
                    }}>
                        <p style={{ fontSize: "40px", fontWeight: "500" }}>Dashboard</p>
                        <Divider />


                        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "200px" }}>

                            {loadingRandom ? (
                                <Skeleton active paragraph={{ rows: 5 }} />
                            ) : (
                                <Card title="Total Employees" style={{ width: 300, marginBottom: 30 }}>
                                    <h1 style={{ fontSize: "48px" }}>{Totall}</h1>
                                </Card>
                            )}




                            {!randomEmployee ? (
                                <Skeleton active paragraph={{ rows: 10 }} />
                            ) : (

                                <Card title="Random Employee of The Day" style={{ width: 500 }}>
                                    {loadingRandom ? (
                                        <Spin />
                                    ) : (
                                        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                                            <Avatar size={80} src={randomEmployee.image} />
                                            <div>
                                                <h3>
                                                    {randomEmployee.firstName} {randomEmployee.lastName}
                                                </h3>
                                                <p>{randomEmployee.company?.name}</p>
                                            </div>
                                        </div>
                                    )}
                                </Card>
                            )}


                        </div>

                        <Card title="Departments List" style={{
                            width: "1000px", marginTop: "100px",
                            display: "flex", flexDirection: "column", marginLeft: "40px"
                        }}>
                            <List
                                bordered
                                dataSource={departments}
                                renderItem={(item) => <List.Item>{item.name}</List.Item>}
                            />
                        </Card>



                    </Content>
                </Layout>
            </Layout>
        </>
    );
}
