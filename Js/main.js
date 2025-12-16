//!!!! !Html Elements!!!!!!!
const forecastContainer = document.querySelector(".forecast-cards");
const inputSearch=document.getElementById("searchCity");
// ??App Variables?????
const allCities=JSON.parse(localStorage.getItem("cities"))||[];
// todo functions//////////
async function getApi(city){
    const http=await fetch(`https://api.weatherapi.com/v1/forecast.json?key=6f720a0a94614391bc8114843250311&q=${city}&days=7`);
  if(http.status===200){
    const response=await http.json(); 
    const locationCounrty=response.location.country;
    const locationName=response.location.name;
        displayData(response.forecast.forecastday,locationName);
     updataCityTitle(locationCounrty,locationName);
     inputSearch.value="";
     const isExist=allCities.some(function(CurrentCity){
      return CurrentCity.city.toLowerCase()===locationName.toLowerCase();
     })
     if(!isExist){
allCities.push({city:locationName,country:locationCounrty});
   localStorage.setItem("cities",JSON.stringify(allCities))
  displayImage(locationName,locationCounrty);;
     }
     
   
  
//   allCities.find(function(city){
//  if(city!=inputSearch.value)
//      return displayImage(locationName,locationCounrty);
//   })
  }
    else{
         Swal.fire({
      icon: 'error',
      title: 'Oops...',
      text: 'Make sure you entered a valid city or Location',
    })
         inputSearch.value=""
    }

}
// getApi("london");
function success(position){
getApi(`${position.coords.latitude} ,${position.coords.longitude}`);
}
function displayData(days){
  const now=new Date();  
    var cardsHtml=``;
for([index,day] of days.entries()){    
    const data= new Date(`${day.date}`);     
    cardsHtml+=`  <div class="${index == 0 ? "card active" : "card"}" data-index=${index} >
      <div class="card-header">
        <div class="day">${data.toLocaleDateString("en-us",{weekday:"long"})}</div>
        <div class="time">${now.getHours()}:${now.getMinutes()} ${now.getHours()>12? "pm" :"am"  } </div>
      </div>
      <div class="card-body">
        <img src="./images/conditions/${day.day.condition.text}.svg"/>
        <div class="degree">${day.hour[now.getHours()].temp_c}°C</div>
      </div>
      <div class="card-data">
        <ul class="left-column">
          <li>Real Feel: <span class="real-feel">${day.hour[now.getHours()].feelslike_c}°C</span></li>
          <li>Wind: <span class="wind">${day.hour[now.getHours()].wind_kph} K/h</span></li>
          <li>Pressure: <span class="pressure">${day.hour[now.getHours()].wind_kph}.pressure_mbMb</span></li>
          <li>Humidity: <span class="humidity">${day.hour[now.getHours()].humidity}</span></li>
        </ul>
        <ul class="right-column">
          <li>Sunrise: <span class="sunrise">${day.astro.sunrise}</span></li>
          <li>Sunset: <span class="sunset">${day.astro.sunset}</span></li>
        </ul>
      </div>
    </div>
    `
}
forecastContainer.innerHTML=cardsHtml;
const cards=document.querySelectorAll(".card");
for(let i=0;i<cards.length;i++){
 
  cards[i].addEventListener("click",function(e){
     const activeCard=document.querySelector(".active");  
  activeCard.classList.remove("active")
cards[i].classList.add("active");
const currentCard=e.currentTarget.dataset.index;
const detailsOfCard=days[currentCard]
displayRainInfo(detailsOfCard)
  }
)}
}
function updataCityTitle(country,city){
 var cityName=document.getElementById("cityName");
 cityName.innerHTML=city+","+country
}
function displayRainInfo(weather){
const bar=document.querySelectorAll(".clock");
for(let i=0;i<bar.length;i++){
      const clock = bar[i].dataset.clock;
  let height = weather.hour[clock].chance_of_rain;
   bar[i].querySelector(".percent").style.height =height+"%";
}
}
function searchCity(){
 const text=inputSearch.value;
 getApi(text);
}
async function getApiImage(city){
  const https= await fetch(`https://api.unsplash.com/search/photos?page=1&query=${city}&client_id=maVgNo3IKVd7Pw7-_q4fywxtQCACntlNXKBBsFdrBzI&per_page=5&orientation=landscape`);
  const response=await https.json();
return response.results;
  
}
async function displayImage(city,country){  
  const imgSrc=await getApiImage(city);
  if(imgSrc.length !==0){
 const random=Math.trunc(Math.random()*imgSrc.length);
const imags=document.querySelector(".items");
imags.innerHTML += `
  <div class="col-md-3 py-4">
    <div class="item-img overflow-hidden position-relative">
      <button class="delete-btn" onclick="deleteCity()">
        <i class="fa-solid fa-trash"></i>
      </button>
      <img src="${imgSrc[random].urls.regular}" class="w-100" />
    </div>
    <p>${city}, <span>${country}</span></p>
  </div>
`;
  }
}
function deleteCity(item){


}
// *****Events*******
window.addEventListener("load",function(){
      for(let i=0;i<allCities.length;i++){
  displayImage(allCities[i].city,allCities[i].country)
}
  navigator.geolocation.getCurrentPosition(success,function(){
    console.log(allCities);
    
    getApi("cairo");    
  });
})
inputSearch.addEventListener("blur",function(){
  if (inputSearch.value.trim() !== "") searchCity();
})
inputSearch.addEventListener("keydown",function(e){  
if(e.key==="Enter"&& inputSearch.value.trim() !== ""){
  searchCity();

}

})
document.addEventListener("click", function(e) {
  if (e.target.closest(".delete-btn")) {
    const card = e.target.closest(".col-md-3");
    const cityName = card.querySelector("p").textContent.split(",")[0].trim();
card.remove();
    const updatedCities = allCities.filter((c)=>c.city.toLowerCase() !== cityName.toLowerCase());

    localStorage.setItem("cities", JSON.stringify(updatedCities));
  }
});
  