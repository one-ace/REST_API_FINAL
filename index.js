const express = require('express');
const fs = require('fs');
const users = require('./MOCK_DATA.json');

const app = express();
const PORT = 8000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
    console.log("Hello from middleware");
    next();
});

app.get('/users', (req, res) => {
    const html = `
    <ul>
        ${users.map(user => `<li>${user.first_name} ${user.last_name}</li>`).join('')}
    </ul>`;
    return res.send(html);
});

app.get('/api/users', (req, res) => {
    if(!user) return res.status(404).json({ message: "Users not found" });
    return res.json(users);
});

app.get("/api/users/:id", (req, res) => {
    const id = Number(req.params.id);
    const user = users.find(user => user.id === id);

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    return res.json(user);
});

app.post("/api/users", (req, res) => {
    const body = req.body;

    const newUser = { ...body, id: users.length + 1 };
    users.push(newUser);

    if (!body.first_name || !body.last_name || !body.email) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    fs.writeFile("./MOCK_DATA.json", JSON.stringify(users, null, 2), (err) => {
        if (err) {
            return res.status(500).json({ status: "error" });
        }
        return res.status(201).json({
            status: "success",
            newUser
        });
    });
});

app.patch("/api/users/:id", (req, res) => {
    const id = Number(req.params.id);
    const body = req.body;

    const userIndex = users.findIndex(user => user.id === id);

    if (userIndex === -1) {
        return res.status(404).json({ message: "User not found" });
    }

    users[userIndex] = { ...users[userIndex], ...body };

    fs.writeFile("./MOCK_DATA.json", JSON.stringify(users, null, 2), (err) => {
        if (err) {
            return res.status(500).json({ status: "error" });
        }

        return res.json({
            status: "success",
            updatedUser: users[userIndex]
        });
    });
});

app.delete("/api/users/:id", (req, res) => {
    const id = Number(req.params.id);

    const userIndex = users.findIndex(user => user.id === id);

    if (userIndex === -1) {
        return res.status(404).json({ message: "User not found" });
    }

    const deletedUser = users.splice(userIndex, 1);

    fs.writeFile("./MOCK_DATA.json", JSON.stringify(users, null, 2), (err) => {
        if (err) {
            return res.status(500).json({ status: "error" });
        }

        return res.json({
            status: "success",
            deletedUser: deletedUser[0]
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});