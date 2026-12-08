const IMG_URL = "https://image.tmdb.org/t/p/w500";
// const SERVER = 'https://api.themoviedb.org/3';
// const API_KEY = 'c4b49e7768ee912ee3dc401470e53da7';

const leftMenu = document.querySelector(".left-menu");
const hamburger = document.querySelector(".hamburger");
const dropdown = document.querySelectorAll(".dropdown");
const tvShowsList = document.querySelector(".tv-shows__list");
const modal = document.querySelector(".modal");
const tvShows = document.querySelector(".tv-shows");
const tvShowsHead = document.querySelector(".tv-shows__head");
const tvCardImg = document.querySelector(".tv-card__img");
const modalTitle = document.querySelector(".modal__title");
const genresList = document.querySelector(".genres-list");
const rating = document.querySelector(".rating");
const description = document.querySelector(".description");
const modalLink = document.querySelector(".modal__link");
const searchForm = document.querySelector(".search__form");
const searchFormInput = document.querySelector(".search__form-input");
const preloader = document.querySelector(".preloader");
const pagination = document.querySelector(".pagination");

const loading = document.createElement("div");
loading.className = "loading";

// Класс который выполняет запрос к базе данных
const DBService = class {
  constructor() {
    this.SERVER = "https://api.themoviedb.org/3";
    this.API_KEY = "c4b49e7768ee912ee3dc401470e53da7";
  }

  getData = async (url) => {
    const res = await fetch(url);

    if (res.ok) {
      return res.json();
    } else {
      throw new Error(`Не удалось получить данные по адресу ${url}`);
    }
  };

  getTestData = () => {
    return this.getData("test.json");
  };

  getTestCard = () => {
    return this.getData("card.json");
  };

  getSearcgResult = (query) => {
    this.temp = `${this.SERVER}/search/tv?api_key=${this.API_KEY}&language=ru-RU&page=1&query=${query}&include_adult=true`;
    return this.getData(this.temp);
  };

  getNextPage = (page) => {
    return this.getData(this.temp + "&page=" + page);
  };

  getTvShow = (id) =>
    this.getData(
      `${this.SERVER}/tv/${id}?api_key=${this.API_KEY}&language=ru-RU&include_adult=true`,
    );

  getTopRated = () =>
    this.getData(
      `${this.SERVER}/tv/top_rated?api_key=${this.API_KEY}&language=ru-RU&include_adult=true`,
    );

  getPopular = () =>
    this.getData(
      `${this.SERVER}/tv/popular?api_key=${this.API_KEY}&language=ru-RU&include_adult=true`,
    );

  getToday = () =>
    this.getData(
      `${this.SERVER}/tv/airing_today?api_key=${this.API_KEY}&language=ru-RU&include_adult=true`,
    );

  getWeek = () =>
    this.getData(
      `${this.SERVER}/tv/on_the_air?api_key=${this.API_KEY}&language=ru-RU&include_adult=true`,
    );
};

//Проверка getSearcgResult
// console.log(new DBService().getSearcgResult('Папа'));

const dbService = new DBService();

//Формирование карточки фильма
const renderCard = (response, target) => {
  tvShowsList.textContent = "";

  if (!response.total_results) {
    loading.remove();
    tvShowsHead.textContent = "По вашему запросу ничего не найдено.";
    tvShowsHead.style.cssText = "color:red;";
    return;
  }

  tvShowsHead.textContent = target ? target.textContent : "Результат поиска:";
  tvShowsHead.style.color = "green";

  response.results.forEach((item) => {
    const {
      backdrop_path: backdrop,
      name: title,
      poster_path: poster,
      vote_average: vote,
      id,
    } = item;

    const posterIMG = poster ? IMG_URL + poster : "/img/no-poster.jpg";
    const backdropIMG = backdrop ? IMG_URL + backdrop : "";
    const voteElem = vote ? `<span class="tv-card__vote">${vote}</span>` : "";

    const card = document.createElement("li");
    // console.dir(card);

    card.className = "tv-shows__item";
    card.innerHTML = `
			<a href="#" class="tv-card" id="${id}">
				${voteElem}
				<img
					class="tv-card__img"
					src="${posterIMG}"
					data-backdrop="${backdropIMG}"
					alt="${title}"
				>
				<h4 class="tv-card__head">${title}</h4>
			</a>
		`;
    // console.log(card);

    loading.remove();

    tvShowsList.append(card);
  });

  pagination.innerHTML = "";

  if (response.total_pages > 1) {
    for (let i = 1; i <= response.total_pages; i++) {
      pagination.innerHTML += `<li><a href="#" class="pages">${i}</a></li>`;
    }
  }
};
//===========================================================================

// {
tvShows.append(loading);
new DBService().getTestData().then(renderCard);
// }

//ПОИСК

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const value = searchFormInput.value.trim();

  if (value) {
    tvShows.append(loading);
    new DBService().getSearcgResult(value).then(renderCard);
  }

  searchFormInput.value = "";
});
//=====================================================================

//Меню
const closeDropdown = () => {
  dropdown.forEach((item) => {
    // console.log(item);
    item.classList.remove("active");
  });
};

hamburger.addEventListener("click", () => {
  leftMenu.classList.toggle("openMenu");
  hamburger.classList.toggle("open");
  closeDropdown();
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".left-menu")) {
    leftMenu.classList.remove("openMenu");
    hamburger.classList.remove("open");
    closeDropdown();
  }
});

leftMenu.addEventListener("click", (event) => {
  event.preventDefault();

  const target = event.target;
  const dropdown = target.closest(".dropdown");

  if (dropdown) {
    dropdown.classList.toggle("active");
    // leftMenu.classList.toggle('openMenu');
    // hamburger.classList.toggle('open');
  }

  if (target.closest("#top-rated")) {
    tvShows.append(loading);
    dbService.getTopRated().then((response) => renderCard(response, target));
  }

  if (target.closest("#popular")) {
    tvShows.append(loading);
    dbService.getPopular().then((response) => renderCard(response, target));
  }

  if (target.closest("#week")) {
    tvShows.append(loading);
    dbService.getWeek().then((response) => renderCard(response, target));
  }

  if (target.closest("#today")) {
    tvShows.append(loading);
    dbService.getToday().then((response) => renderCard(response, target));
  }

  if (target.closest("#search")) {
    tvShowsList.textContent = "";
    tvShowsHead.textContent = "";
  }
});
//=========================================================================

// Открытие модального окна
tvShowsList.addEventListener("click", (event) => {
  event.preventDefault();

  const target = event.target;
  const card = target.closest(".tv-card");

  if (card) {
    preloader.style.display = "block";

    new DBService()
      .getTvShow(card.id)
      .then((data) => {
        console.log(data);
        const posterIMG = data.poster_path
          ? IMG_URL + data.poster_path
          : "img/no-poster.jpg";

        tvCardImg.src = posterIMG;
        tvCardImg.alt = data.name;
        modalTitle.textContent = data.name;
        // genresList.innerHTML = data.genres.redice((acc, item) => `${acc}<li>${item.name}</li>`, '');
        genresList.textContent = "";

        // data.genres.forEach(item => {
        // 	genresList.innerHTML += `<li>${item.name}</li>`;
        // })
        for (const item of data.genres) {
          genresList.innerHTML += `<li>${item.name}</li>`;
        }
        rating.textContent = data.vote_average;
        description.textContent = data.overview;
        modalLink.href = data.homepage;
      })
      .then(() => {
        document.body.style.overflow = "hidden";
        modal.classList.remove("hide");
      })
      .finally(() => {
        preloader.style.display = "";
      });
  }
});
//============================================================================

//закрытие модалки
modal.addEventListener("click", (event) => {
  const target = event.target;
  const cross = target.closest(".cross");

  if (cross || target.classList.contains("modal")) {
    document.body.style.overflow = "";
    modal.classList.add("hide");
  }
});
//==============================================================================

//Замена картинки
const changeImage = (event) => {
  const card = event.target.closest(".tv-shows__item");

  if (card) {
    const img = card.querySelector(".tv-card__img");

    if (img.dataset.backdrop) {
      // деструктуризация
      [img.src, img.dataset.backdrop] = [img.dataset.backdrop, img.src];
    }
  }
};

tvShowsList.addEventListener("mouseover", changeImage);
tvShowsList.addEventListener("mouseout", changeImage);
//==============================================================================

pagination.addEventListener("click", (event) => {
  event.preventDefault();

  const target = event.target;

  if (target.classList.contains("pages")) {
    tvShows.append(loading);
    dbService.getNextPage(target.textContent).then(renderCard);
  }
});
