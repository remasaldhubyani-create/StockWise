// User (Fay): the person who is logged in.
// Admin extends User and overrides isAdmin() (class inheritance, Module 1).
export class User {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.email = data.email;
    this.role = data.role;
  }

  isAdmin() {
    return false;
  }

  firstName() {
    return this.name.split(" ")[0];
  }

  // static factory: builds the right class from the data PHP sends
  static fromServer(data) {
    if (data.role === "admin") {
      return new Admin(data);
    }
    return new User(data);
  }
}

export class Admin extends User {
  isAdmin() {
    return true;
  }
}
