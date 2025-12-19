import express from "express";
import mongoose, { version } from "mongoose";
import dotenv from "dotenv";
import swaggerdoc from "swagger-jsdoc";
import swaggerui from "swagger-ui-express";
const app = express();

const options={

  definition:{
    openapi:'3.0.0',
    info :{
      title:"first api project",
      version:"1.0.0"

    },
    servers:[
      {
        url:'http://localhost:8000'
      }
    ]
  },
  apis:['./index.js']
}
const swaggerspec=swaggerdoc(options)
app.use('/api-docs',swaggerui.serve,swaggerui.setup(swaggerspec))

dotenv.config();

app.use(express.json());


const PORT = process.env.PORT || 8000;

const MONGOURL = process.env.MONGO_URL;

mongoose
  .connect(MONGOURL)
  .then(() => {
    console.log("Database connected successfully.");
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => console.log("Database connection failed:", error));

const userSchema = new mongoose.Schema({
  Name: String,
  Age: Number,
});

const UserModel = mongoose.model("users", userSchema);

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         age:
 *           type: number
 */

/**
 * @swagger
 * /:
 *   get:
 *     description: "first api endpoint"
 *     summary: "Get a welcome message"
 *     responses:
 *       200:
 *         description: "Welcome message"
 */
app.get("/", (req, res) => {
  res.send("Server is up. Use the /users endpoints for REST operations.");
});

// RESTful CRUD endpoints for users
/**
 * @swagger
 * /users:
 *   get:
 *     summary: "Get all users"
 *     description: "Retrieve a list of all users"
 *     responses:
 *       200:
 *         description: "List of all users"
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 */
app.get("/users", async (req, res) => {
  try {
    const users = await UserModel.find();
    res.json(users);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: "Get a user by ID"
 *     description: "Retrieve a user by ID"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: "User ID"
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: "User details"
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 */

app.get("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const user = await UserModel.findById(id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

/**
 * @swagger
 * /users:
 *   post:
 *     summary: "Create a new user"
 *     description: "Create a new user with the provided name and age"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               age:
 *                 type: number
 *     responses:
 *       201:
 *         description: "User created successfully"
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 */

app.post("/users", async (req, res) => {
  try {
    const { name, age } = req.body;
    if (!name) return res.status(400).json({ error: "name is required" });
    const newUser = new UserModel({ name, age });
    const saved = await newUser.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error("Error creating user:", err);
    res.status(500).json({ error: "Failed to create user" });
  }
});

/**
 * @swagger
 * /users/{id}:
 *   put:
 *     summary: "Update a user by ID"
 *     description: "Update a particular user by ID"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: "User ID"
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               age:
 *                 type: number
 *     responses:
 *       200:
 *         description: "User updated successfully"
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 */

app.put("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const updated = await UserModel.findByIdAndUpdate(id, updates, { new: true });
    if (!updated) return res.status(404).json({ error: "User not found" });
    res.json(updated);
  } catch (err) {
    console.error("Error updating user:", err);
    res.status(500).json({ error: "Failed to update user" });
  }
});

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: "Delete a user by ID"
 *     description: "Delete a user by ID"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: "User ID"
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: "User deleted successfully"
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 */

app.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const removed = await UserModel.findByIdAndDelete(id);
    if (!removed) return res.status(404).json({ error: "User not found" });
    res.json({ message: "User deleted" });
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).json({ error: "Failed to delete user" });
  }
});