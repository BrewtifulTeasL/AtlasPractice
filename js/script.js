const search = document.querySelector(".search");
const blok_cards = document.querySelector("#cards");
let cards = [];
const filters = document.querySelectorAll(".filter input");
const model_count = document.querySelector("#count");
let models = [];

// Поиск, фильтры
function filter_cards() {
  let search_text = search.value;
  search_text = search_text.trim();
  search_text = search_text.toLowerCase();
  const category = document.querySelector(".filter input:checked").value;
  let found = 0;

  cards.forEach((card, index) => {
    const model = models[index];
    const text = (model.title + " " + model.developer).toLowerCase();
    const search_ok = text.includes(search_text);

    let filter_ok;
    if (category === "все") {
      filter_ok = true;
    } else {
      filter_ok = model.tags.includes(category);
    }

    if (search_ok && filter_ok) {
      card.hidden = false;
      found += 1;
    } else {
      card.hidden = true;
    }
  });

  if (found === 0) {
    model_count.textContent = "Ничего не найдено. Измени запрос или выбери другую задачу.";
  } else {
    model_count.textContent = "Найдено моделей: " + found;
  }
}

search.addEventListener("input", filter_cards);
filters.forEach((input) => {
  input.addEventListener("change", filter_cards);
});

// Сравнение
const selection_text = document.querySelector("#selection_text");
const sravnit = document.querySelector("#sravnit");
const sravnenie = document.querySelector("#tests > details");
const help = document.querySelector("#help_text");
const table = document.querySelector("#tests table");
const rows = document.querySelectorAll("#tests table tr");
const lcr_cells = rows[1].querySelectorAll("td");
const hle_cells = rows[2].querySelectorAll("td");
const model_links = rows[0].querySelectorAll("a");
const selected_models = [-1, -1]; // -1 модель пока не выбрана

function update_selection() {
  let selected_count = 0;
  if (selected_models[0] !== -1) {
    selected_count += 1;
  }
  if (selected_models[1] !== -1) {
    selected_count += 1;
  }

  selection_text.textContent = "Для сравнения выбрано " + selected_count + " из 2 моделей.";
  table.hidden = true;
  sravnenie.open = false;

  if (selected_count === 2) {
    sravnit.disabled = false;
    help.textContent = 'Нажми "Сравнить 2 модели", чтобы увидеть результаты.';
  } else {
    sravnit.disabled = true;
    help.textContent = "Выбери две модели в коллекции.";
  }

  cards.forEach((card, index) => {
    const button = card.querySelector("button");
    const selected = index === selected_models[0] || index === selected_models[1];
    if (selected) {
      button.disabled = false;
      button.textContent = "Убрать из сравнения";
    } else {
      button.disabled = selected_count === 2;
      button.textContent = "К сравнению";
    }
  });
}

sravnit.addEventListener("click", () => {
  selected_models.forEach((model_index, column) => {
    const model = models[model_index];

    if (model.mode === "") {
      model_links[column].textContent = model.title;
    } else {
      model_links[column].textContent = model.title + " (" + model.mode + ")";
    }

    model_links[column].href = model.benchmarksrc;
    lcr_cells[column].textContent = model.scores[0] + "%";
    hle_cells[column].textContent = model.scores[1] + "%";
  });


  help.textContent = "Сравнение выбранных моделей.";
  table.hidden = false;
  sravnenie.open = true;
  location.hash = "tests";
});

// Промпт
const form = document.querySelector("#form");
const task = document.querySelector("#form select");
const tema_input = document.querySelector("#down");
const result = document.querySelector("#prompt_result");
const copy_button = document.querySelector("#copy_prompt");
const copy_status = document.querySelector("#copy_status");

const texts = {
  "Разобраться в теме": "Объясни простыми словами тему",
  "Подготовиться к зачёту": "Составь план подготовки к зачёту по теме",
  "Разобрать текст": "Помоги разобрать текст по теме",
  "Написать материал": "Помоги составить план материала по теме",
  "Разобрать код": "Помоги разобраться в коде по теме"
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const tema = tema_input.value.trim();
  clear_prompt();

  if (tema === "") {
    result.textContent = "Напиши тему, чтобы составить промпт.";
    tema_input.focus();
    return;
  }

  const start = texts[task.value];
  const end = "Покажи на конкретном примере и дай пару вопросов, чтобы проверить, всё ли я понял.";

  result.textContent = start + " " + tema + ". " + end;
  copy_button.disabled = false;
});

function clear_prompt() {
  result.textContent = "";
  copy_status.textContent = "";
  copy_button.disabled = true;
}
tema_input.addEventListener("input", clear_prompt);
task.addEventListener("change", clear_prompt);

copy_button.addEventListener("click", () => {
  navigator.clipboard.writeText(result.textContent).then(() => {
    copy_status.textContent = "Промпт скопирован.";
  });
});

function show_cards() {
  models.forEach((model, index) => {
    const card = document.createElement("article");
    card.innerHTML = `
      <img width="48" height="48">
      <h3></h3>
      <p class="developer"></p>
      <p class="description"></p>
      <p class="tags"></p>
      <p class="access"></p>
      <details>
        <summary>Подробнее</summary>
        <p class="example"></p>
        <p><a></a></p>
      </details>
      <button type="button">К сравнению</button>
    `;
    card.querySelector("img").src = model.image;
    card.querySelector("img").alt = model.developer;
    card.querySelector("h3").textContent = model.title;
    card.querySelector(".developer").textContent = model.developer;
    card.querySelector(".description").textContent = model.description;
    card.querySelector(".tags").textContent = "Задачи: " + model.tags.join(", ") + ".";
    card.querySelector(".access").textContent = model.access;
    card.querySelector(".example").textContent = model.example;
    card.querySelector("a").href = model.link;
    card.querySelector("a").textContent = model.linktext;
    card.querySelector("button").addEventListener("click", () => {
      change_selection(index);
    });
    blok_cards.append(card);
  });
  cards = blok_cards.querySelectorAll("article");
  filter_cards();
}

function change_selection(index) {
  if (index === selected_models[0]) {
    selected_models[0] = selected_models[1];
    selected_models[1] = -1;
  } else if (index === selected_models[1]) {
    selected_models[1] = -1;
  } else if (selected_models[0] === -1) {
    selected_models[0] = index;
  } else if (selected_models[1] === -1) {
    selected_models[1] = index;
  }
  update_selection();
}

function load_data() {
  fetch("data/data.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Не удалось загрузить данные");
      }
      return response.json();
    })
    .then((data) => {
      models = data;
      show_cards();

      search.disabled = false;
      filters.forEach((input) => {
        input.disabled = false;
      });
    })
    .catch(() => {
      model_count.textContent = "Не удалось загрузить данные. Обнови страницу.";
    });
}

load_data();