import User from "./models/user.model";

const run = async () => {
    const user = new User({
        name: "Biswajit",
        email: "test@gmail.com",
        password: "123456",
    });

    console.log(user);
};

run();