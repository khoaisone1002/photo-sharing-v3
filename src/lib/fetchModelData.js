const BASE_URL = "https://pj8rfx-4000.csb.app"; // backend của bạn

function fetchModel(url) {
  return fetch(BASE_URL + url, {
    credentials: "include", // ✅ thêm dòng này để gửi session cookie
  })
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      return res.json();
    })
    .catch((error) => {
      console.error("fetchModel error:", error);
      throw error;
    });
}

export default fetchModel;
