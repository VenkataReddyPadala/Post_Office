let ipAddress,
  postOffices = [];

document.addEventListener("DOMContentLoaded", function () {
  fetch("https://api.ipify.org/?format=json")
    .then((response) => response.json())
    .then((data) => {
      document.getElementById("ip-address").textContent = data.ip;
      ipAddress = data.ip;
    })
    .catch((error) => {
      console.error("Error fetching IP address:", error);
    });
  startPage();
});

function startPage() {
  const startBtn = document.getElementById("start");
  startBtn.addEventListener("click", () => {
    document.querySelector(".banner").remove();
    document.querySelector(".maincontent").style.display = "block";
    document.getElementById("ip-address").textContent = `${ipAddress}`;
    showLocationDetails();
  });
}
async function getLocation() {
  try {
    const response = await fetch(`https://ipapi.co/${ipAddress}/json/`);
    const data = await response.json();
    return data;
  } catch (err) {
    console.error("Error fetching your address", err);
  }
}
async function showLocationDetails() {
  const locationData = await getLocation();
  const container = document.querySelector(".ipdetails");
  container.innerHTML = "";
  let output = "";
  output = `<p>Lat:<span>${locationData.latitude}<span></p>
  <p>City:<span>${locationData.city}<span></p>
  <p>Organisation:<span>${locationData.org}<span></p>
  <p>Long:<span>${locationData.longitude}<span></p>
  <p>Region:<span>${locationData.region}<span></p>
  <p>Hostname:<span>${locationData.asn}<span></p>`;
  container.innerHTML = output;
  displayMap(locationData);
  displayTimezone(locationData);
}

function displayMap(locationData) {
  const map = document.querySelector(".map");
  map.innerHTML = "";
  let output = "";
  output = `<iframe src="https://maps.google.com/maps?q=${locationData.latitude}, ${locationData.longitude}&z=15&output=embed" width="100%" height="400px" frameborder="0" style="border:0"></iframe>`;
  map.innerHTML = output;
}

async function displayTimezone(locationData) {
  try {
    let postOfficeDetails = await getPostOfficeAPI(locationData.postal);
    if (!postOfficeDetails || postOfficeDetails.length === 0) {
      console.error("No data returned from API");
      return;
    }
    postOfficeDetails = postOfficeDetails[0];
    const timezone = document.querySelector(".timezoneinfo");
    timezone.innerHTML = "";
    let output = "";
    output = `<p>Time Zone: <span>${locationData.timezone}<span></p>
  <p>Date And Time: <span>${new Date().toLocaleString(
    `${locationData.country_code}`,
    {
      timeZone: locationData.timezone,
    }
  )}<span></p>
  <p>Pincode: <span>${locationData.postal}</span></p>
  <p>${postOfficeDetails.Message.split(":")[0]}: <span>${
      postOfficeDetails.Message.split(":")[1]
    }<span></p>`;
    timezone.innerHTML = output;
    postOffices = postOfficeDetails.PostOffice;
    displayPostOffices(postOffices);
  } catch (error) {
    console.error("Error fetching post office details:", error);
  }
}
async function getPostOfficeAPI(pincode) {
  try {
    const response = await fetch(
      `https://api.postalpincode.in/pincode/${pincode}`
    );
    const data = await response.json();
    return data;
  } catch (err) {
    console.error("Error fetching nearby post offices", err);
  }
}

// function displayPostOffices(postOfficesArr) {
//   const postofficeEle = document.querySelector(".postoffices");
//   postofficeEle.innerHTML = "";
//   let output = "";
//   postOfficesArr.forEach((office) => {
//     output += `<div>
//                 <p>Name: ${office.Name}</p>
//                 <p>BranchType : ${office.BranchType}</p>
//                 <p>DeliveryStatus : ${office.DeliveryStatus}</p>
//                 <p>District : ${office.District}</p>
//                 <p>Division : ${office.Division}</p>
//             </div>  `;
//   });
//   postofficeEle.innerHTML = output;
// }
// const searchBox = document.querySelector("#searchBox");
// searchBox.addEventListener("input", () => {
//   const value = searchBox.value.trim().toLowerCase();
//   console.log(value);
//   if (value === "") {
//     displayPostOffices(postOffices);
//     return;
//   }
//   let newOffices = postOffices.filter(
//     (office) => office.Name.includes(value) || office.BranchType.includes(value)
//   );
//   displayPostOffices(newOffices);
// });

function displayPostOffices(postOfficesArr) {
  const postofficeEle = document.querySelector(".postoffices");
  postofficeEle.innerHTML = "";
  let output = "";
  postOfficesArr.forEach((office) => {
    output += `<div>
                <p>Name: ${office.Name}</p>
                <p>BranchType : ${office.BranchType}</p>
                <p>DeliveryStatus : ${office.DeliveryStatus}</p>
                <p>District : ${office.District}</p>
                <p>Division : ${office.Division}</p>
            </div>  `;
  });
  postofficeEle.innerHTML = output;
}

const searchBox = document.querySelector("#searchBox");
searchBox.addEventListener("input", () => {
  const value = searchBox.value.trim().toLowerCase();
  console.log(value);

  if (value === "") {
    displayPostOffices(postOffices);
    return;
  }
  let newOffices = postOffices.filter(
    (office) =>
      office.Name.toLowerCase().includes(value) ||
      office.BranchType.toLowerCase().includes(value)
  );
  displayPostOffices(newOffices);
});
