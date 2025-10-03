async function fetchCover(title) {
  const encodedTitle = encodeURIComponent(title);
  const searchUrl = `https://openlibrary.org/search.json?title=${encodedTitle}`;

  try {
    const response = await fetch(searchUrl);
    const data = await response.json();

    if (data.docs && data.docs.length > 0) {
      const book = data.docs[0]; // პირველი შედეგი
      if (book.cover_i) {
        return `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`;
      }
    }
    return null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

async function loadCovers() {
  const bookCards = document.querySelectorAll(".book-card");

  for (const card of bookCards) {
    const title = card.dataset.title;
    const imgUrl = await fetchCover(title);
    const placeholder = card.querySelector(".cover-placeholder");

    if (imgUrl) {
      const img = document.createElement("img");
      img.src = imgUrl;
      img.alt = title;
      placeholder.replaceWith(img);
    } else {
      placeholder.textContent = "Cover not found";
    }
  }
}

document.addEventListener("DOMContentLoaded", loadCovers);