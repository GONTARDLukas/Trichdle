import Task from "../models/userModel.js";
import User from "../models/userModel.js"



async function listUsers(req, res) {
  const users = await User.getUsers();
  res.json(users);
}

export default listUsers;