require('dotenv').config()
const express = require('express')
const jwt = require('jsonwebtoken')
const fs = require('fs')
const path = require("path")
const databasePath = path.join(__dirname, "database/user.json")
const app = express()
app.use(express.json())

const secretKey = process.env.SECRET_KEY || "mySecretKey"

if (!fs.existsSync(databasePath)) {
    fs.writeFileSync(databasePath, JSON.stringify([]))
}

app.post('/register', (req, res) => {
    const { username, password } = req.body
    if (!username || !password)
        return res.status(400).json({ error: 'all boxes must be filled' })

    const users = JSON.parse(fs.readFileSync(databasePath, "utf8") || "[]")

    if (users.find((el) => el.username === username)) {
        return res.status(409).json({ error: 'user is already exist' }) 
    }
    console.log(databasePath);
    
    users.push({ username, password })
    fs.writeFileSync(databasePath, JSON.stringify(users, null, 2))

    res.status(201).json({ message: 'successfully registered' })
})

app.post('/login', (req, res) => {
    const { username, password } = req.body
    if (!username || !password)
        return res.status(400).json({ error: 'all boxes must be filled' })

    const users = JSON.parse(fs.readFileSync(databasePath))
    const user = users.find((el) => el.username === username && el.password === password)

    if (!user) return res.status(401).json({ error: 'login or password is wrong' })

    const token = jwt.sign({ username }, secretKey, { expiresIn: '1h' })
    res.status(200).json({ token })
})

app.get('/profile', (req, res) => {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (!token) return res.status(401).json({ error: 'token is required' })

    jwt.verify(token, secretKey, (err, user) => {
        if (err) return res.status(403).json({ error: 'incorrect token' })
        res.status(200).json({ message: `hello, ${user.username}!`, user })
    })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`server is running on port:${PORT}`))
