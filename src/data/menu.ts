export type MenuItem = {
  id: string;
  name: string;
  price: number; // MXN
  image: any;
};

export const MENU: MenuItem[] = [
  { id: "classic", name: "Classic Burger", price: 129, image: require("../../assets/b1.png") },
  { id: "chicken", name: "Chicken Burger", price: 95, image: require("../../assets/b2.png") },
  { id: "bbq", name: "BBQ", price: 119, image: require("../../assets/b3.png") },
  { id: "double", name: "Double Menu", price: 269, image: require("../../assets/b4.png") },
];
