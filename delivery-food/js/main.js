const cartButton = document.querySelector("#cart-button");
const modal = document.querySelector(".modal");
const close = document.querySelector(".close");
const buttonAuth = document.querySelector(".button-auth");
const modalAuth = document.querySelector(".modal-auth");
const closeAuth = document.querySelector(".close-auth");
const loginForm = document.querySelector("#logInForm");
const loginInput = document.querySelector("#login");
const userName = document.querySelector(".user-name");
const buttonOut = document.querySelector(".button-out");
const cardsRestaurants = document.querySelector(".cards-restaurants");
const containerPromo = document.querySelector(".container-promo");
const restaurants = document.querySelector(".restaurants");
const menu = document.querySelector(".menu");
const logo = document.querySelector(".logo");
const cardsMenu = document.querySelector(".cards-menu");
const restaurantTitle = document.querySelector(".restaurant-title");
const rating = document.querySelector(".rating");
const minPrice = document.querySelector(".price");
const category = document.querySelector(".category");
const cartBody = document.querySelector(".cart-body");
const cartTotalPrice = document.querySelector(".total-price");
const buttonClearCart = document.querySelector(".clear-cart");

let login = localStorage.getItem("userLogin");

// const cart = JSON.parse(localStorage.getItem('gloDeliveryCart')) || [];
const cart = [];

const loadCart = function () {
  if (localStorage.getItem(login)) {
    cart.push(...JSON.parse(localStorage.getItem(login)));
  }
};

const saveCart = function () {
  localStorage.setItem(login, JSON.stringify(cart));
};

const getData = async function (url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Ошибка по адресу ${url}, статус ошибки: ${response.status}`,
    );
  }

  return await response.json();

  // console.log(response.json());
};
// console.log(getData('./db/partners.json'));

function toggleModal() {
  modal.classList.toggle("is-open");
}

function toggleModalAuth() {
  modalAuth.classList.toggle("is-open");
}

function loginMask(string) {
  return !!string.trim();
}

const valid = function (str) {
  const nameReg = /^[a-zA-Z][a-zA-Z0-9-_\.]{1,20}$/;
  return nameReg.test(str);
};

function returnMain() {
  containerPromo.classList.remove("hide");
  restaurants.classList.remove("hide");
  menu.classList.add("hide");
}

function authorized() {
  function logOut() {
    login = null;

    cart.length = 0;

    localStorage.removeItem("userLogin");

    buttonAuth.style.display = "";
    userName.style.display = "";
    buttonOut.style.display = "";
    cartButton.style.display = "";

    buttonOut.removeEventListener("click", logOut);

    checkAuth();
    returnMain();
  }

  userName.textContent = login;

  buttonAuth.style.display = "none";
  userName.style.display = "block";
  buttonOut.style.display = "flex";
  cartButton.style.display = "flex";

  buttonOut.addEventListener("click", logOut);

  loadCart();
}

function notAuthorized() {
  function logIn(event) {
    event.preventDefault();

    // if(loginMask(loginInput.value)) {
    if (valid(loginInput.value)) {
      console.log(loginInput.value);

      login = loginInput.value;

      localStorage.setItem("userLogin", login);

      toggleModalAuth();

      buttonAuth.removeEventListener("click", toggleModalAuth);
      closeAuth.removeEventListener("click", toggleModalAuth);
      loginForm.removeEventListener("submit", logIn);

      loginForm.reset();

      checkAuth();
    } else {
      alert('Поле "Логин" должно быть заполнено!');
    }
  }

  buttonAuth.addEventListener("click", toggleModalAuth);
  closeAuth.addEventListener("click", toggleModalAuth);
  loginForm.addEventListener("submit", logIn);
}

const checkAuth = () => (login ? authorized() : notAuthorized());

function createRestaurant({
  image,
  kitchen,
  name,
  price,
  products,
  stars,
  time_of_delivery: timeOfDelivery,
}) {
  const restaurant = document.createElement("article");
  restaurant.className = "card card-restaurant";
  restaurant.products = products;
  restaurant.heading = [name, price, stars, kitchen];

  restaurant.insertAdjacentHTML(
    "beforeend",
    `
		<img src="${image}" alt="${name}" class="card-image"/>
		<div class="card-text">
			<div class="card-heading">
				<h3 class="card-title">${name}</h3>
				<span class="card-tag tag">${timeOfDelivery} мин</span>
			</div>
			<div class="card-info">
				<div class="rating">${stars}</div>
				<div class="price">От ${price} ₽</div>
				<div class="category">${kitchen}</div>
			</div>
		</div>
	`,
  );

  cardsRestaurants.insertAdjacentElement("beforeend", restaurant);
}

function createCardGood({ id, name, description, price, image }) {
  // console.log(goods);

  // const { id, name, description, price, image} = goods;

  const card = document.createElement("article");
  card.classList.add("card");
  card.id = id;
  card.insertAdjacentHTML(
    "beforeend",
    `
		<img src="${image}" alt="${name}" class="card-image"/>
		<div class="card-text">
			<div class="card-heading">
				<h3 class="card-title card-title-reg">${name}</h3>
			</div>
			<div class="card-info">
				<div class="ingredients">${description}</div>
			</div>
			<div class="card-buttons">
				<button class="button button-primary button-add-cart">
					<span class="button-card-text">В корзину</span>
					<span class="button-cart-svg"></span>
				</button>
				<strong class="card-price card-price-bold">${price} ₽</strong>
			</div>
		</div>
	`,
  );

  cardsMenu.insertAdjacentElement("beforeend", card);
}

function openGoods(event) {
  const restaurant = event.target.closest(".card-restaurant");

  if (restaurant) {
    // console.log(restaurant);

    if (login) {
      const [name, price, stars, kitchen] = restaurant.heading;

      cardsMenu.textContent = "";

      restaurantTitle.textContent = name;
      rating.textContent = stars;
      minPrice.textContent = `От ${price} ₽`;
      category.textContent = kitchen;

      containerPromo.classList.add("hide");
      restaurants.classList.add("hide");
      menu.classList.remove("hide");

      getData(`./db/${restaurant.products}`).then(function (data) {
        // console.log(data);
        data.forEach(createCardGood);
      });
    } else {
      alert("Вы должны зарегистрироваться!");
      toggleModalAuth();
    }
  }
}

function addToCart(event) {
  const target = event.target;
  const buttonAddToCart = target.closest(".button-add-cart");

  if (buttonAddToCart) {
    const card = target.closest(".card");
    const id = card.id;
    const title = card.querySelector(".card-title").textContent;
    const cost = card.querySelector(".card-price").textContent;

    // ищем товары с одинаковым id в корзине
    const food = cart.find(function (item) {
      return item.id === id;
    });

    //если id совпадает добавляем count
    if (food) {
      food.count += 1;
    } else {
      cart.push({ id, title, cost, count: 1 });
    }

    // console.log(cart);
  }

  saveCart();
}

function renderCart() {
  cartBody.textContent = "";

  cart.forEach(function ({ id, title, cost, count }) {
    const itemCart = `
			<div class="food-row">
			<span class="food-name">${title}</span>
			<strong class="food-price">${cost}</strong>
			<div class="food-counter">
				<button class="counter-button counter-minus" data-id="${id}">-</button>
				<span class="counter">${count}</span>
				<button class="counter-button counter-plus" data-id="${id}">+</button>
			</div>
			</div>
		`;

    cartBody.insertAdjacentHTML("afterbegin", itemCart);
  });

  const totalPrice = cart.reduce(function (result, item) {
    return result + parseFloat(item.cost) * item.count;
  }, 0);

  cartTotalPrice.textContent = totalPrice;
}

function changeCount(event) {
  const target = event.target;

  if (target.classList.contains("counter-button")) {
    const food = cart.find(function (item) {
      return item.id === target.dataset.id;
    });

    if (target.classList.contains("counter-minus")) {
      food.count--;

      if (food.count === 0) {
        cart.splice(cart.indexOf(food), 1);
      }
    }

    if (target.classList.contains("counter-plus")) food.count++;

    renderCart();
  }
  saveCart();
}

(function init() {
  getData("./db/partners.json").then(function (data) {
    data.forEach(createRestaurant);
  });

  logo.addEventListener("click", returnMain);

  cartButton.addEventListener("click", function () {
    renderCart();
    toggleModal();
  });

  buttonClearCart.addEventListener("click", function () {
    cart.length = 0;
    renderCart();
  });

  cartBody.addEventListener("click", changeCount);

  close.addEventListener("click", toggleModal);

  cardsRestaurants.addEventListener("click", openGoods);

  cardsMenu.addEventListener("click", addToCart);

  checkAuth();

  new Swiper(".swiper", {
    loop: true,
    autoplay: true,
  });
})();
