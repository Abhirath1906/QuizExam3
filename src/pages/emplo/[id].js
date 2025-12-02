import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Layout,
    Menu,
    Card,
    Button,
    Divider,
    Modal,
    Form,
    Input,
    Select,
    Skeleton,
    message,
} from "antd";
import { MenuOutlined } from "@ant-design/icons";
import { useAppContext } from "../../context/AppContext";

const { Header, Sider, Content } = Layout;


export async function getStaticPaths() {
    const res = await fetch("https://dummyjson.com/users");
    const data = await res.json();

    const paths = data.users.map((user) => ({
        params: { id: user.id.toString() },
    }));

    return {
        paths,
        fallback: true,
    };
}


export async function getStaticProps({ params }) {
    const resUser = await fetch(`https://dummyjson.com/users/${params.id}`);
    const user = await resUser.json();

    const resDept = await fetch("https://dummyjson.com/products/categories");
    const departments = await resDept.json();

    return {
        props: {
            user,
            departments,
        },
        revalidate: 60,
    };
}

export default function EmployeeDetail({ user, departments }) {
    const [Open, setOpen] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [employee, setEmployee] = useState(user);
    const router = useRouter()


    const { theme, toggleTheme } = useAppContext();

    if (!employee) {
        return <Skeleton active />;
    }

    const handleDelete = () => {
        message.success("Deleted Success");
    };


    const handleEdit = (values) => {
        setEmployee({
            ...employee,
            ...values,
            company: {
                ...employee.company,
                department: values.department,
            },
        });
        setOpenEdit(false);
        message.success("Updated Success");
    };

    return (
        <>
            <Layout>

                <Sider
                    collapsed={!Open}
                    style={{ height: "150vh", backgroundColor: "black", color: "white" }}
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
                            <Link href="/Dashboard">Dashboard</Link>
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
                        <p style={{ fontSize: "40px", fontWeight: "500" }}>
                            Employees Detail
                        </p>
                        <Divider />

                        {!employee ? (
                            <Skeleton active paragraph={{ rows: 10 }} />
                        ) : (
                            <Card>

                                <div style={{ display: "flex", gap: "30px" }}>
                                    <img
                                        src={employee.image}
                                        alt="profile"
                                        width={150}
                                        style={{ borderRadius: "12px" }}
                                    />

                                    <div>
                                        <h2>
                                            {employee.firstName} {employee.lastName}
                                        </h2>
                                        <p>Email: {employee.email}</p>
                                        <p>Phone: {employee.phone}</p>
                                        <p>Age: {employee.age}</p>
                                        <p>
                                            Address: {employee.address?.address},{" "}
                                            {employee.address?.city}
                                        </p>
                                        <p>Company: {employee.company?.name}</p>
                                        <p>Department: {employee.company?.department}</p>
                                    </div>
                                </div>

                                <Divider />


                                <div style={{ display: "flex", gap: "15px" }}>

                                    <Button onClick={() => router.back()}>Back</Button>


                                    <Button type="primary" onClick={() => setOpenEdit(true)}>
                                        Edit Employee
                                    </Button>

                                    <Button danger onClick={handleDelete}>
                                        Delete Employee
                                    </Button>
                                </div>
                            </Card>
                        )}
                    </Content>
                </Layout>
            </Layout>


            <Modal
                title="Edit Employee"
                open={openEdit}
                onCancel={() => setOpenEdit(false)}
                footer={null}
            >
                <Form layout="vertical" onFinish={handleEdit}>
                    <Form.Item
                        label="First Name"
                        name="firstName"
                        initialValue={employee?.firstName}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        label="Last Name"
                        name="lastName"
                        initialValue={employee?.lastName}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        label="Email"
                        name="email"
                        initialValue={employee?.email}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        label="Department"
                        name="department"
                        initialValue={employee?.company?.department}
                    >
                        <Select>
                            {departments.map((dept) => (
                                <Select.Option key={dept.slug} value={dept.name}>
                                    {dept.name}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Button type="primary" htmlType="submit" block>
                        Save Changes
                    </Button>
                </Form>
            </Modal>
        </>
    );
}
