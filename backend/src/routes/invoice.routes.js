import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    invoices: [
      {
        id: "INV-2046",
        orderId: "WM1024",
        customer: "Priya Sharma",
        date: "24 Dec",
        amount: 450,
        status: "Unpaid",
      },
      {
        id: "INV-2045",
        orderId: "WM1023",
        customer: "Rahul Mehta",
        date: "23 Dec",
        amount: 820,
        status: "Unpaid",
      },
      {
        id: "INV-2044",
        orderId: "WM1021",
        customer: "Vikram Rao",
        date: "22 Dec",
        amount: 1150,
        status: "Paid",
      },
      {
        id: "INV-2043",
        orderId: "WM1019",
        customer: "Arjun Pillai",
        date: "21 Dec",
        amount: 300,
        status: "Paid",
      },
      {
        id: "INV-2042",
        orderId: "WM1017",
        customer: "Karan Malhotra",
        date: "19 Dec",
        amount: 180,
        status: "Paid",
      },
      {
        id: "INV-2041",
        orderId: "WM1016",
        customer: "Divya Iyer",
        date: "12 Dec",
        amount: 540,
        status: "Overdue",
      },
      {
        id: "INV-2040",
        orderId: "WM1012",
        customer: "Nikhil Joshi",
        date: "9 Dec",
        amount: 720,
        status: "Overdue",
      },
    ],
  });
});

export default router;