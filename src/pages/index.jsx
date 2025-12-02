import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Layout, Menu, Table, Input, Card, Space, Select, Button, Divider, Skeleton } from "antd";
import { MenuOutlined } from "@ant-design/icons";
import { useAppContext } from "../context/AppContext";
const { Header, Sider, Content } = Layout;
const { Search } = Input;

export async function getServerSideProps() {
  const resUsers = await fetch("https://dummyjson.com/users");
  const usersData = await resUsers.json();

  return {
    props: {
      employees: usersData.users || [],
    },
  };
}

export default function Employees({ employees }) {
  const [Open, setOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState(null);
  const [Loading, setLoading] = useState(true)
  const [Fill, setFill] = useState([]);

  const { theme, toggleTheme } = useAppContext();

  const departmentOptions = useMemo(() => {
    return [...new Set(employees.map(emp => emp.company?.department))];
  }, [employees]);



  const filteredData = useMemo(() => {

    return employees.filter((item) => {

      const matchName = item.firstName
        .toLowerCase()
        .includes(searchText.toLowerCase());

      const matchDept = departmentFilter
        ? item.company?.department === departmentFilter
        : true;

      return matchName && matchDept;

    });


  }, [employees, searchText, departmentFilter]);


  useEffect(() => {
    setLoading(true);

    const timer = setTimeout(() => {
      setLoading(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, [searchText, departmentFilter, employees]);



  const exportToCSV = () => {
    if (!Fill.length) return;

    const headers = Object.keys(Fill[0]).join(",");
    const rows = Fill.map(item =>
      Object.values(item).map(val => `"${val}"`).join(",")
    );

    const csvContent = [headers, ...rows].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "employees-list.csv";
    link.click();
  };

  useEffect(() => {
    setFill(filteredData);
  }, [filteredData]);



  const columns = [
    {
      title: "Name",
      dataIndex: "firstName",
      render: (_, record) => `${record.firstName} ${record.lastName}`,
    },
    {
      title: "Email",
      dataIndex: "email",
    },
    {
      title: "Company",
      dataIndex: ["company", "name"],
    },
    {
      title: "Department",
      dataIndex: ["company", "department"],
    },
    {
      title: "Action",
      render: (_, record) => (
        <Link href={`/emplo/${record.id}`}>
          <Button type="link">View Details</Button>
        </Link>
      ),
    },
  ];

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
                style={{ marginLeft: "550px", marginTop: "-30px",color:"black", }}
              >
                {theme === "dark" ? "Light" : "Dark"}
              </Button>
            </div>
          </Header>

          <Content style={{  padding: "50px", height: "140vh",
             backgroundColor: theme === "dark" ? "#020617" : "white",
             color: theme === "dark" ? "white" : "black",
             transition: "0.4s",
           }}>
            <p style={{ fontSize: "40px", fontWeight: "500" }}>Employees List</p>
            <Divider />

            <Card>
              <Space style={{ marginBottom: 20 }}>
                <Search
                  placeholder="Search by name"
                  onChange={(e) => setSearchText(e.target.value)}
                  style={{ width: 250 }}
                />

                <Select
                  placeholder="Filter by Department"
                  allowClear
                  style={{ width: 250 }}
                  onChange={(value) => setDepartmentFilter(value)}
                >
                  {departmentOptions.map((dept) => (
                    <Select.Option key={dept} value={dept}>
                      {dept}
                    </Select.Option>
                  ))}
                </Select>

                <Button type="primary" onClick={exportToCSV}>
                  Export Books to CSV
                </Button>
              </Space>



              {Loading ? (
                <Skeleton active paragraph={{ rows: 10 }} />
              ) : (
                <Table
                  columns={columns}
                  dataSource={filteredData}
                  rowKey="id"
                  pagination={{ pageSize: 8 }}
                />
              )}


            </Card>
          </Content>
        </Layout>
      </Layout>
    </>
  );
}
