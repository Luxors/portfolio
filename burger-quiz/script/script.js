document.addEventListener('DOMContentLoaded', function () {

	const btnOpenModal = document.querySelector('#btnOpenModal');
	// console.log(btnOpenModal);
	// const modal = document.querySelector('.modal');
	const modalBlock = document.querySelector('#modalBlock');
	const modalDialog = document.querySelector('.modal-dialog');
	// console.log(modalBlock);
	const closeModal = document.querySelector('#closeModal');
	const questionTitle = document.querySelector('#question');
	const formAnswers = document.querySelector('#formAnswers');
	const burgerBtn = document.getElementById('burger');
	// console.log(burgerBtn);
	const nextBtn = document.getElementById('next');
	// console.log(nextBtn);
	const prevBtn = document.getElementById('prev');
	const sendBtn = document.getElementById('send');

	const questions = [
		{
			question: "Какого цвета бургер?",
			answers: [
				{
					title: 'Стандарт',
					image: 'burger'
				},
				{
					title: 'Черный',
					image: 'burgerBlack'
				}
			],
			type: 'radio'
		},
		{
			question: "Из какого мяса котлета?",
			answers: [
				{
					title: 'Курица',
					image: 'chickenMeat'
				},
				{
					title: 'Говядина',
					image: 'beefMeat'
				},
				{
					title: 'Свинина',
					image: 'porkMeat'
				}
			],
			type: 'radio'
		},
		{
			question: "Дополнительные ингредиенты?",
			answers: [
				{
					title: 'Помидор',
					image: 'tomato'
				},
				{
					title: 'Огурец',
					image: 'cucumber'
				},
				{
					title: 'Салат',
					image: 'salad'
				},
				{
					title: 'Лук',
					image: 'onion'
				}
			],
			type: 'checkbox'
		},
		{
			question: "Добавить соус?",
			answers: [
				{
					title: 'Чесночный',
					image: 'sauce1'
				},
				{
					title: 'Томатный',
					image: 'sauce2'
				},
				{
					title: 'Горчичный',
					image: 'sauce3'
				}
			],
			type: 'radio'
		}
	];

	let clientWidth = document.documentElement.clientWidth;

	if (clientWidth < 768) {
		burgerBtn.style.display = 'flex';
	} else {
		burgerBtn.style.display = 'none';
	}

	window.addEventListener('resize', function () {
		clientWidth = document.documentElement.clientWidth;

		if (clientWidth < 768) {
			burgerBtn.style.display = 'flex';
		} else {
			burgerBtn.style.display = 'none';
		}
	})

	let count = -100;
	let interval;

	modalDialog.style.top = `${count}%`;

	const animateModal = () => {
		modalDialog.style.top = `${count}%`;
		count += 4;

		if (count < 0) {
			requestAnimationFrame(animateModal);
		} else {
			// cancelAnimationFrame(animateModal);
			count = -100;
		}
	}

	burgerBtn.addEventListener('click', function () {
		this.classList.add('active');
		modalBlock.classList.add('d-block');
		playTest();
	})

	btnOpenModal.addEventListener('click', () => {
		requestAnimationFrame(animateModal);
		modalBlock.classList.add('d-block');
		playTest();
	})

	closeModal.addEventListener('click', () => {
		burgerBtn.classList.remove('active');
		modalBlock.classList.remove('d-block');
	})

	modalBlock.addEventListener('click', function (event) {
		if (!event.target.closest('.modal-content')) {
			burgerBtn.classList.remove('active');
			modalBlock.classList.remove('d-block');
		}
	})

	const playTest = () => {

		const userAnswers = [];

		let numberQuestion = 0;

		const renderAnswers = (index) => {
			questions[index].answers.forEach((answer) => {
				const answerEl = document.createElement('div');

				answerEl.classList.add('answers-item', 'd-flex', 'flex-column');

				// console.log(answerEl);
				answerEl.innerHTML = `
					<input type="${questions[index].type}" id="${answer.title}" name="answer" class="d-none" value="${answer.title}">
					<label for="${answer.title}" class="d-flex flex-column justify-content-between">
						<img class="answerImg" src="./image/${answer.image}.png" alt="burger">
						<span>${answer.title}</span>
					</label>
				`;
				formAnswers.appendChild(answerEl);
				// console.log(formAnswers);
			})
		}		

		const renderQuestion = (indexQuestion) => {

			formAnswers.innerHTML = '';

			if (numberQuestion >= 0 && numberQuestion <= questions.length - 1) {
				questionTitle.textContent = questions[indexQuestion].question;

				renderAnswers(indexQuestion);

				nextBtn.classList.remove('d-none');
				prevBtn.classList.remove('d-none');
				sendBtn.classList.add('d-none');
			}

			if (numberQuestion <= 0) {
				prevBtn.classList.add('d-none');
			}

			if (numberQuestion >= questions.length) {
				nextBtn.classList.add('d-none');
				prevBtn.classList.add('d-none');
				sendBtn.classList.remove('d-none');

				questionTitle.textContent = '';
				formAnswers.innerHTML = `
				  <div class="form-group">
						<label for="numberPhone" >Entet </label>
						<input type="phone" class="form-control" id="numberPhone">
					</div>
				`;
			}

			if (numberQuestion >= questions.length + 1) {
				formAnswers.textContent = 'Спасибо!';
				setTimeout(() => {
					modalBlock.classList.remove('d-block');
				}, 2000);
			}
		}

		renderQuestion(numberQuestion);

		const checkUserAnswers = () => {
			const obj = {};

			const inputs = [...formAnswers.elements].filter((input) => input.checked || input.id === 'numberPhone');

			inputs.forEach((input, index) => {
				if (numberQuestion >= 0 && numberQuestion <= questions.length - 1) {
					obj[`${index}_${questions[numberQuestion].question}`] = input.value;
				}

				if (numberQuestion === questions.length) {
					obj['Номер телефона'] = input.value;
				}
			})

			userAnswers.push(obj);

			// console.log(userAnswers);
		}

		nextBtn.onclick = () => {
			checkUserAnswers();
			numberQuestion++;
			renderQuestion(numberQuestion);
		}

		prevBtn.onclick = () => {
			numberQuestion--;
			renderQuestion(numberQuestion);
		}

		sendBtn.onclick = () => {
			checkUserAnswers();
			numberQuestion++;
			renderQuestion(numberQuestion);
			console.log(userAnswers);
		}
		
	}
})
