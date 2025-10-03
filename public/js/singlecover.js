async function fetchCover(title) {
  const encodedTitle = encodeURIComponent(title);
  const searchUrl = `https://openlibrary.org/search.json?title=${encodedTitle}`;

  try {
    const response = await fetch(searchUrl);
    const data = await response.json();

    if (data.docs && data.docs.length > 0) {
      const book = data.docs[0];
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

// ერთი წიგნის სურათის ჩასატვირთად
async function loadSingleCover(title) {
  const placeholder = document.querySelector(".cover-placeholder");
  const imgUrl = await fetchCover(title);

  if (imgUrl) {
    const img = document.createElement("img");
    img.src = imgUrl;
    img.alt = title;
    placeholder.replaceWith(img);
  } else {
    placeholder.textContent = "Cover not found";
  }
}
