const express = require("express");
const path = require("path");
const flash = require("connect-flash");
const UserModel = require("./models/UserModel.js"); // Correct model
const mongoose = require("mongoose");
const expressSession = require("express-session");
mongoose.connect(
  "mongodb+srv://lwinmoeoose:PNAIVVz4nwifx3Pv@cluster0.utxbc.mongodb.net/my_database?retryWrites=true&w=majority&appName=Cluster0",
  { useNewUrlParser: true, useUnifiedTopology: true } // useUnifiedTopology is recommended to avoid warnings
);

global.loggedIn = null;
global.usertype = null;
global.result = null;
global.testtype = null;
const app = express();
const ejs = require("ejs");

app.set("view engine", "ejs");

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(
  expressSession({
    secret: "keyboard cat",
    resave: false, // Recommended to avoid issues
    saveUninitialized: false, // Recommended to avoid issues
  })
);
app.use(flash());
app.use("*", (req, res, next) => {
  loggedIn = req.session.userId;
  usertype = req.session.userType;
  testType = req.session.testType;
  result = req.session.result;
  next();
});
const resullistController = require("./controller/ResultList.js");
const DashboardController = require("./controller/Dashboard");
const G_TestController = require("./controller/G_Test");
const G_TestUpdateController = require("./controller/G_TestUpdate");
const newUserController = require("./controller/newUser");
const storeUserController = require("./controller/storeUser.js");
const G2_TestController = require("./controller/G2_Test");
const LOGINController = require("./controller/LOGIN");
const loginUserController = require("./controller/LOGINUSER");
const G2_StorePostController = require("./controller/G2_Store");
const validateMiddleware = require("./middleware/validateMiddleware");
const authMiddleware = require("./middleware/authMiddleware");
const redirectIfAuthenticatedMiddleware = require("./middleware/redirectIfAuthenticatedMiddleware");
const logoutController = require("./controller/logout");
const AppointmentController = require("./controller/Appointment");
const AppointmentStoreController = require("./controller/AppointmentStore");
const AppointmentRoutesController = require("./controller/timeslots");
const examinercontroller = require("./controller/examiner.js");
const GetAppointmentsController = require("./controller/GetAppointments.js");
const examinerStorecontroller = require("./controller/examinerStore.js");

app.get("/", DashboardController);
app.get("/G_TEST/", authMiddleware, G_TestController);
app.get("/G2_TEST/", authMiddleware, G2_TestController);
//app.get('/G_TEST/search', G_SearchController);
app.post("/G_TEST/Update", authMiddleware, G_TestUpdateController);
//app.get('/G2_Test/update',authMiddleware, G_SearchController);

app.get("/ResultList/", resullistController);

app.post("/G2_TEST/store", validateMiddleware, G2_StorePostController);

app.get("/auth/login", redirectIfAuthenticatedMiddleware, LOGINController);
app.post(
  "/users/login",
  redirectIfAuthenticatedMiddleware,
  loginUserController
);
app.get("/auth/register", redirectIfAuthenticatedMiddleware, newUserController);

app.post(
  "/users/register",
  redirectIfAuthenticatedMiddleware,
  storeUserController
);
app.use(AppointmentRoutesController);
app.get("/appointments", authMiddleware, AppointmentController);
app.get("/examiner", authMiddleware, examinercontroller);
app.get("/examiner/appointments", authMiddleware, GetAppointmentsController);
app.post("/examiner/store", authMiddleware, examinerStorecontroller);
app.post("/appointments/create", AppointmentStoreController);
app.get("/auth/logout", logoutController);
app.get("/");
app.use((req, res) => res.render("notfound"));

app.listen(4000, () => {
  console.log("App listening on port 4000");
});
