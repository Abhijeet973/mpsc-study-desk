// Map study notes and approximate point locations. See ATLAS_SOURCES.md.
{
  const table = source => Object.fromEntries(source.trim().split('\n').map(line => {
    const [id, name, centre, area, water, terrain, places] = line.split('|');
    return [id, { name, centre, area:Number(area), water, terrain, places }];
  }));
  const maharashtra = table(`
466|Ahilyanagar|Ahilyanagar · Nashik division|17048|Godavari, Pravara, Mula, Sina and Bhima basin|Sahyadri in the west, Kalsubai and Harishchandragad|Shirdi, Bhandardara, Shani Shingnapur
467|Akola|Akola · Amravati division|5676|Purna, Morna and Katepurna|Purna valley and Balapur–Akola plains|Narnala Fort, Katepurna Wildlife Sanctuary
468|Amravati|Amravati · Amravati division|12210|Purna, Wardha and Sipna|Satpura hills and Melghat|Chikhaldara, Melghat Tiger Reserve, Ambadevi Temple
469|Chhatrapati Sambhajinagar|Chhatrapati Sambhajinagar · Marathwada|10107|Godavari, Kham and Shivna|Ajanta hills and Deccan basalt plateau|Ajanta Caves, Ellora Caves, Daulatabad, Jayakwadi
470|Beed|Beed · Marathwada|10693|Godavari, Sindphana and Manjara basin|Balaghat uplands|Kankaleshwar Temple, Parli Vaijnath, Majalgaon Reservoir
471|Bhandara|Bhandara · Nagpur division|4087|Wainganga, Bawanthadi and Chulband|Eastern Vidarbha rice plains and low hills|Gosekhurd Dam, Pauni, Koka Wildlife Sanctuary
472|Buldhana|Buldhana · Amravati division|9661|Purna and Penganga|Ajanta–Satmala uplands and Lonar crater|Lonar Lake Ramsar site, Shegaon, Sindkhed Raja
473|Chandrapur|Chandrapur · Nagpur division|11443|Wardha, Wainganga, Irai and Penganga|Forest belts and Wardha valley coalfield|Tadoba–Andhari Tiger Reserve, Ballarpur Fort
474|Dhule|Dhule · Nashik division|7195|Panjhra, Burai and Tapi basin|Khandesh plains, Satpura foothills and western uplands|Laling Fort, Songir Fort, Aner Dam
475|Gadchiroli|Gadchiroli · Nagpur division|14412|Wainganga, Pranhita, Indravati and Godavari|Bhamragad hills and forested eastern Deccan|Bhamragad Wildlife Sanctuary, Markanda temple complex
476|Gondia|Gondia · Nagpur division|5234|Wainganga, Bagh and Chulband|Forested eastern Vidarbha uplands and rice plains|Navegaon National Park, Nagzira Wildlife Sanctuary
477|Hingoli|Hingoli · Marathwada|4827|Kayadhu, Penganga and Purna basin|Deccan plateau and local escarpments|Aundha Nagnath, Siddheshwar Reservoir
478|Jalgaon|Jalgaon · Nashik division|11765|Tapi, Girna, Waghur and Purna|Khandesh plain between Satpura and Ajanta hills|Patnadevi, Pal, Padmalaya
479|Jalna|Jalna · Marathwada|7718|Godavari, Dudhana and Purna|Ajanta uplands and Deccan basalt plateau|Jamb Samarth, Matsyodari Temple, Rajur Ganapati
480|Kolhapur|Kolhapur · Pune division|7685|Panchganga, Warna and Dudhganga|Sahyadri and western plateau valleys|Mahalakshmi Temple, Panhala, Radhanagari Wildlife Sanctuary
481|Latur|Latur · Marathwada|7157|Manjara, Terna and Tawarja|Balaghat plateau and Manjara valley|Udgir Fort, Kharosa Caves, Siddheshwar Temple
482|Mumbai City|Mumbai · Konkan division|157|Mumbai Harbour, Mahim Bay and tidal waters|Coastal islands, reclaimed land and Malabar Hill|Gateway of India, CSMT, Victorian Gothic and Art Deco Ensembles
483|Mumbai Suburban|Bandra · Konkan division|446|Mithi, Dahisar, Poisar and Oshiwara|Salsette, urban coastal plain and Kanheri hills|Sanjay Gandhi National Park, Kanheri Caves, Juhu
484|Nagpur|Nagpur · Nagpur division|9892|Kanhan, Pench and Nag|Deccan plateau and Satpura foothills|Deekshabhoomi, Ramtek, Pench Tiger Reserve
485|Nanded|Nanded · Marathwada|10528|Godavari, Penganga and Manjara|Godavari valley and Kinwat forested uplands|Hazur Sahib, Mahur Fort and Renuka Devi Temple
486|Nandurbar|Nandurbar · Nashik division|5955|Narmada, Tapi and Gomai|Satpura uplands, Toranmal plateau and Tapi valley|Toranmal, Prakasha, Akkalkuwa tribal belt
487|Nashik|Nashik · Nashik division|15530|Godavari, Darna, Girna and Vaitarna headwaters|Trimbak hills, Satmala and Salher|Trimbakeshwar, Nandur Madhameshwar, Salher Fort
488|Dharashiv|Dharashiv · Marathwada|7569|Terna, Manjara basin and Sina basin|Balaghat uplands and Deccan plateau|Tuljapur, Dharashiv Caves, Naldurg Fort
489|Parbhani|Parbhani · Marathwada|6214|Godavari, Purna and Dudhana|Godavari–Purna plains and basalt uplands|Gangakhed, Jintur Jain caves, Yeldari Dam area
490|Pune|Pune · Pune division|15643|Bhima, Mula–Mutha, Indrayani and Nira|Sahyadri and the rain-shadow plateau|Shivneri, Rajgad, Lohagad, Shaniwar Wada
491|Raigad|Alibag · Konkan division|7152|Savitrī, Kundalika, Patalganga and Amba|Konkan coast, Sahyadri escarpment and Matheran|Raigad Fort, Elephanta Caves, Murud–Janjira, Khanderi
492|Ratnagiri|Ratnagiri · Konkan division|8208|Vashishti, Shastri and Kajali|Konkan coast, laterite plateaus and Sahyadri|Ganpatipule, Suvarnadurg, Ratnadurg, Thibaw Palace
493|Sangli|Sangli · Pune division|8572|Krishna, Warna and Yerala|Sahyadri foothills in the west and dry eastern plateau|Sangli Ganapati Temple, Sagareshwar, Chandoli
494|Satara|Satara · Pune division|10480|Krishna, Koyna, Venna and Nira|Mahabaleshwar plateau, Sahyadri and Kaas|Kaas Plateau, Pratapgad, Koyna Dam
495|Sindhudurg|Oros · Konkan division|5207|Karli, Gad and Terekhol|Southern Konkan coast and Amboli Ghats|Sindhudurg Fort, Vijaydurg, Amboli, Tarkarli
496|Solapur|Solapur · Pune division|14895|Bhima, Sina, Nira and Man|Dry Deccan plateau and Bhima valley|Pandharpur, Akkalkot, Ujani Reservoir
497|Thane|Thane · Konkan division|4214|Ulhas, Bhatsa and Vaitarna basin|Sahyadri foothills and Thane Creek|Thane Creek Ramsar site, Tansa Sanctuary, Naneghat approaches
498|Wardha|Wardha · Nagpur division|6309|Wardha, Bor and Dham|Deccan uplands and black-soil valley|Sevagram Ashram, Paunar, Bor Tiger Reserve
499|Washim|Washim · Amravati division|4898|Penganga, Kayadhu and Adan|Basalt uplands of southern Berar|Balaji Temple, Poharadevi, Karanja Lad
500|Yavatmal|Yavatmal · Amravati division|13582|Wardha, Penganga and Bembla|Forested plateau and river valleys|Tipeshwar Wildlife Sanctuary, Bembla Dam
665|Palghar|Palghar · Konkan division|5344|Vaitarna, Surya, Tansa and Damanganga basin|Konkan littoral, Jawhar plateau and Sahyadri|Vasai Fort, Dahanu, Jawhar and tribal Warli art
`);
  const india = table(`
AN|Andaman and Nicobar Islands|Sri Vijaya Puram · Union Territory|8249|Bay of Bengal and Andaman Sea|Island arc, Barren Island volcano|Cellular Jail, Mahatma Gandhi Marine National Park, Great Nicobar
AP|Andhra Pradesh|Amaravati · State|162968|Godavari, Krishna and Pennar|Eastern Ghats and coastal deltas|Tirupati, Borra Caves, Pulicat Lake shared with Tamil Nadu
AR|Arunachal Pradesh|Itanagar · State|83743|Siang, Subansiri, Lohit and Kameng|Eastern Himalaya|Tawang Monastery, Namdapha, Glaw Lake
AS|Assam|Dispur · State|78438|Brahmaputra, Barak and Manas|Brahmaputra floodplain and Barail Hills|Kaziranga, Manas, Majuli, Sivasagar
BR|Bihar|Patna · State|94163|Ganga, Kosi, Gandak and Son|Middle Gangetic Plain and southern uplands|Bodh Gaya, Nalanda, Vikramshila
CG|Chhattisgarh|Raipur · State|135192|Mahanadi, Indravati and Hasdeo|Chhattisgarh plain, Maikal and Bastar plateau|Chitrakote Falls, Sirpur, Kanger Valley
CH|Chandigarh|Chandigarh · Union Territory|114|Sukhna Choe and Sukhna Wetland|Shivalik foothills|Capitol Complex, Rock Garden, Sukhna Ramsar site
DH|Dadra and Nagar Haveli and Daman and Diu|Daman · Union Territory|603|Damanganga and Arabian Sea|Coastal enclaves and inland foothills|Diu Fort, Daman Fort, Silvassa
DL|Delhi|New Delhi · National Capital Territory|1483|Yamuna|Delhi Ridge, northern extension of the Aravalli|Red Fort, Qutb Minar, Humayun’s Tomb
GA|Goa|Panaji · State|3702|Mandovi, Zuari and Terekhol|Konkan coast and Western Ghats|Churches and Convents of Goa, Dudhsagar Falls
GJ|Gujarat|Gandhinagar · State|196244|Narmada, Tapi, Sabarmati and Mahi|Rann of Kachchh, Saurashtra and Gir|Dholavira, Rani ki Vav, Gir National Park
HR|Haryana|Chandigarh · State|44212|Yamuna, Ghaggar and Markanda|Indo-Gangetic plains, Shivalik edge and Aravalli hills|Kurukshetra, Rakhigarhi, Sultanpur
HP|Himachal Pradesh|Shimla · State|55673|Sutlej, Beas, Ravi and Chenab|Western Himalaya, Dhauladhar and cold desert of Spiti|Great Himalayan National Park, Kullu, Kalka–Shimla Railway
JK|Jammu and Kashmir|Srinagar and Jammu · Union Territory|42241|Jhelum, Chenab, Tawi and Wular Lake|Kashmir Valley and Pir Panjal|Dal Lake, Vaishno Devi, Dachigam
JH|Jharkhand|Ranchi · State|79716|Damodar, Subarnarekha and North Koel|Chota Nagpur plateau and Parasnath Hill|Betla, Hundru Falls, Deoghar
KA|Karnataka|Bengaluru · State|191791|Krishna, Kaveri, Tungabhadra and Sharavathi|Western Ghats, Deccan plateau and coastal Karavali|Hampi, Pattadakal, Western Ghats sites
KL|Kerala|Thiruvananthapuram · State|38863|Periyar, Bharathapuzha and Vembanad|Malabar coast and Western Ghats, including Anamudi|Periyar Tiger Reserve, Vembanad–Kol Wetland, Fort Kochi
LK|Ladakh|Leh · Union Territory|59146|Indus, Shyok, Nubra and Zanskar|Karakoram, Ladakh Range and high cold desert|Hemis, Pangong Tso, Tso Moriri
LD|Lakshadweep|Kavaratti · Union Territory|32|Arabian Sea lagoons|Low coral islands and atolls|Agatti, Minicoy, Kavaratti
MP|Madhya Pradesh|Bhopal · State|308252|Narmada, Chambal, Betwa and Son|Malwa plateau, Vindhya, Satpura and Maikal hills|Sanchi, Bhimbetka, Khajuraho, Kanha
MH|Maharashtra|Mumbai · State|307713|Godavari, Krishna, Bhima, Tapi and Wardha|Konkan, Sahyadri, Deccan plateau and Satpura|Ajanta, Ellora, Maratha Military Landscapes, Lonar
MN|Manipur|Imphal · State|22327|Manipur River, Barak and Loktak Lake|Central valley enclosed by hills|Keibul Lamjao National Park, Loktak, Kangla
ML|Meghalaya|Shillong · State|22429|Umngot, Simsang and Umiam|Khasi, Garo and Jaintia hills|Living root bridges, Sohra, Nokrek
MZ|Mizoram|Aizawl · State|21081|Tlawng and Chhimtuipui (Kaladan)|Lushai Hills and Phawngpui|Phawngpui National Park, Dampa Tiger Reserve
NL|Nagaland|Kohima · State|16579|Doyang, Dikhu and Dhansiri|Naga Hills and Saramati|Kohima War Cemetery, Dzükou Valley, Kisama
OD|Odisha|Bhubaneswar · State|155707|Mahanadi, Brahmani, Baitarani and Chilika|Eastern Ghats and coastal plains|Konark, Chilika, Similipal, Bhitarkanika
PB|Punjab|Chandigarh · State|50362|Sutlej, Beas and Ravi|Alluvial plains, with Shivalik foothills in northeast|Golden Temple, Harike Wetland, Jallianwala Bagh
PY|Puducherry|Puducherry · Union Territory|492|Bay of Bengal, Arabian Sea and Godavari distributaries by enclave|Coastal enclave plains|Puducherry, Karaikal, Mahe and Yanam
RJ|Rajasthan|Jaipur · State|342239|Chambal, Banas and Luni|Thar Desert and Aravalli, including Guru Shikhar|Hill Forts of Rajasthan, Keoladeo, Jantar Mantar
SK|Sikkim|Gangtok · State|7096|Teesta and Rangit|Eastern Himalaya and Khangchendzonga|Khangchendzonga National Park, Nathu La, Rumtek
TN|Tamil Nadu|Chennai · State|130058|Kaveri, Vaigai, Palar and Tamiraparani|Nilgiris, Eastern Ghats and Coromandel Coast|Great Living Chola Temples, Mahabalipuram, Gingee
TS|Telangana|Hyderabad · State|112077|Godavari, Krishna, Manjira and Musi|Deccan plateau and Nallamala margins|Ramappa Temple, Charminar, Kawal
TR|Tripura|Agartala · State|10486|Gomati, Manu and Khowai|Parallel hill ranges and intervening valleys|Unakoti, Neermahal, Sepahijala
UK|Uttarakhand|Dehradun · State|53483|Bhagirathi, Alaknanda, Yamuna and Kali|Garhwal and Kumaon Himalaya, Nanda Devi|Valley of Flowers, Corbett, Haridwar and the Char Dham
UP|Uttar Pradesh|Lucknow · State|240928|Ganga, Yamuna, Gomti, Ghaghara and Rapti|Gangetic Plain and Vindhyan margins|Taj Mahal, Varanasi, Sarnath, Dudhwa
WB|West Bengal|Kolkata · State|88752|Hooghly, Teesta, Damodar and Ganga delta|Darjeeling Himalaya, plains and Sundarbans|Sundarbans, Santiniketan, Darjeeling Himalayan Railway
`);

  function places(source) {
    return source.trim().split('\n').map(row => {
      const [type, name, longitude, latitude, description] = row.split('|');
      return { type, name, location:[Number(longitude), Number(latitude)], description };
    });
  }
  const maharashtraPoints = places(`
Relief|Kalsubai|73.71|19.60|Highest peak in Maharashtra (1,646 m), in the Sahyadri near Bhandardara, Ahilyanagar.
Relief|Salher|73.94|20.72|High fort of the Selbari range in Nashik district. One of the Maratha Military Landscapes components.
Relief|Harishchandragad|73.78|19.39|Western Ghats hill fort with the Konkan Kada escarpment and the nearby Taramati summit.
Relief|Mahabaleshwar|73.66|17.93|Sahyadri plateau in Satara and source area of the Krishna River.
Relief|Toranmal|74.46|21.85|Hill station on a Satpura plateau in Nandurbar district.
Relief|Chikhaldara|77.32|21.41|Satpura hill station in the Melghat landscape of Amravati.
Relief|Amboli Ghat|74.00|15.96|Wet Sahyadri escarpment at the southern end of the Maharashtra Konkan.
Relief|Balaghat uplands|76.15|18.81|Broad upland belt of the Deccan plateau in Marathwada, south of the Godavari valley.
Relief|Ajanta hills|75.62|20.50|Basalt escarpments and uplands near the Ajanta Caves and the Khandesh–Marathwada transition.
Relief|Bhamragad hills|80.39|19.42|Forested eastern Maharashtra near the Indravati and Pranhita river system.
Relief|Matheran|73.27|18.99|Hill station on an isolated plateau above the Konkan coastal plain in Raigad.
Water|Trimbak, Godavari headwaters|73.53|19.94|Godavari source area in the Brahmagiri hills near Trimbakeshwar, Nashik.
Water|Jayakwadi Dam|75.37|19.48|Storage on the Godavari near Paithan. The impounded lake is called Nath Sagar.
Water|Koyna Dam|73.75|17.40|Hydroelectric reservoir on the Koyna, a major tributary of the Krishna.
Water|Ujani Reservoir|75.12|18.08|Reservoir on the Bhima in the Solapur region, upstream of Pandharpur.
Water|Gosekhurd Dam|79.67|20.92|Major project on the Wainganga in Bhandara district.
Water|Bhandardara|73.75|19.54|Wilson Dam impounds the Pravara, a tributary of the Godavari.
Water|Nandur Madhameshwar|74.12|20.01|Ramsar wetland near the Godavari–Kadwa confluence in Nashik.
Water|Thane Creek|72.99|19.14|Tidal creek with mudflats and mangroves. Ramsar site known for flamingos.
Water|Lonar Lake|76.51|19.98|Saline–alkaline crater lake in basalt in Buldhana. It is a Ramsar site.
Sites|Ajanta Caves|75.70|20.55|UNESCO-listed Buddhist caves and wall paintings in the Waghora gorge.
Sites|Ellora Caves|75.18|20.03|UNESCO-listed Buddhist, Hindu and Jain caves near Chhatrapati Sambhajinagar.
Sites|Raigad Fort|73.45|18.23|Coronation site of Chhatrapati Shivaji Maharaj and a Maratha Military Landscapes component.
Sites|Shivneri Fort|73.86|19.20|Birthplace of Chhatrapati Shivaji Maharaj and a World Heritage component.
Sites|Sindhudurg Fort|73.46|16.04|Island fort near Malvan and a maritime World Heritage component.
Sites|Panhala Fort|74.11|16.81|Maratha hill fort in Kolhapur district, included in the World Heritage property.
Sites|Kaas Plateau|73.82|17.72|Seasonal wildflowers on a lateritic plateau near Satara, part of the Western Ghats World Heritage property.
Sites|Tadoba–Andhari|79.33|20.30|Forest and tiger reserve in Chandrapur district.
Sites|Melghat Tiger Reserve|77.11|21.40|Satpura forest landscape in Amravati district.
Sites|Sevagram Ashram|78.66|20.73|Gandhi’s ashram near Wardha, associated with the freedom movement.
Sites|Deekshabhoomi|79.07|21.13|Buddhist memorial in Nagpur associated with B. R. Ambedkar’s 1956 conversion.
Sites|Hazur Sahib|77.32|19.15|Sikh takht in Nanded near the Godavari.
Sites|Gateway of India|72.83|18.92|Harbour monument on the Mumbai City waterfront.
Sites|Elephanta Caves|72.93|18.96|UNESCO-listed rock-cut caves on an island in Mumbai Harbour, in Raigad district.
Sites|Pandharpur|75.33|17.68|Vitthal pilgrimage centre on the Bhima, locally called Chandrabhaga.
`);
  const indiaPoints = places(`
Relief|Karakoram|76.55|35.43|High mountain system north of the Ladakh Range. Contains K2.
Relief|Khangchendzonga|88.15|27.70|Eastern Himalayan summit (8,586 m) on the India–Nepal frontier. The Sikkim national park is a mixed World Heritage site.
Relief|Nanda Devi|79.97|30.38|Uttarakhand summit (7,816 m). The national park and Valley of Flowers form a World Heritage property.
Relief|Aravalli and Guru Shikhar|72.78|24.65|Guru Shikhar at Mount Abu is the highest peak of the Aravalli.
Relief|Thar Desert|71.21|26.90|Arid region in western Rajasthan and adjoining Pakistan.
Relief|Satpura and Dhupgarh|78.38|22.45|The Satpura system lies south of the Narmada. Dhupgarh is near Pachmarhi.
Relief|Vindhyan escarpment|78.30|24.24|Central Indian uplands north of the Narmada valley.
Relief|Chota Nagpur Plateau|85.18|23.44|Mineral-rich plateau centred on Jharkhand, drained by the Damodar and Subarnarekha.
Relief|Nilgiris and Doddabetta|76.74|11.40|Highlands where the Western and Eastern Ghats meet. Doddabetta is a noted summit.
Relief|Anaimudi|77.06|10.17|Highest summit of the Western Ghats (2,695 m), in Kerala.
Relief|Shillong Plateau|91.88|25.55|Meghalaya upland with the Garo, Khasi and Jaintia hills.
Relief|Barren Island|93.86|12.28|Active volcano in the Andaman Sea.
Water|Devprayag|78.60|30.15|Bhagirathi and Alaknanda meet here, after which the river is called the Ganga.
Water|Prayagraj Sangam|81.88|25.42|Confluence of the Ganga and Yamuna.
Water|Brahmaputra at Guwahati|91.73|26.20|Major transboundary river flowing west through Assam before entering Bangladesh.
Water|Amarkantak|81.76|22.67|Source region of the Narmada and Son on the Maikal uplands.
Water|Hirakud Dam|83.87|21.52|Major reservoir on the Mahanadi upstream of Sambalpur, Odisha.
Water|Chilika Lake|85.32|19.73|Brackish coastal lagoon in Odisha and one of India’s earliest Ramsar sites.
Water|Wular Lake|74.61|34.35|Freshwater lake in the Kashmir Valley in the Jhelum system.
Water|Loktak Lake|93.79|24.55|Manipur lake known for its floating phumdis and Keibul Lamjao National Park.
Water|Vembanad Lake|76.41|9.60|Kerala backwater system included in the Vembanad–Kol Ramsar site.
Sites|Taj Mahal|78.04|27.17|Mughal monument in Agra on the Yamuna, inscribed on the World Heritage List.
Sites|Dholavira|70.21|23.89|Harappan city in Kachchh, Gujarat. UNESCO World Heritage property.
Sites|Sanchi|77.74|23.48|Buddhist stupas and monuments in Madhya Pradesh.
Sites|Hampi|76.46|15.34|Vijayanagara ruins beside the Tungabhadra in Karnataka.
Sites|Bodh Gaya|84.99|24.70|Mahabodhi Temple Complex in Bihar, associated with the Buddha’s enlightenment.
Sites|Kaziranga|93.36|26.58|Assam floodplain national park known for the greater one-horned rhinoceros.
Sites|Sundarbans|88.78|21.92|Mangrove delta landscape of India and Bangladesh.
Sites|Konark|86.09|19.89|Sun Temple on the Odisha coast, a UNESCO World Heritage property.
Sites|Gir National Park|70.87|21.13|Gujarat forest landscape and main stronghold of the Asiatic lion.
Sites|Cellular Jail|92.75|11.67|Colonial prison at Sri Vijaya Puram connected to India’s freedom struggle.
`);
  const worldPoints = places(`
Relief|Mount Everest|86.93|27.99|Highest mountain above sea level (8,848.86 m), on the Nepal–China frontier.
Relief|Andes|−69.0|−21.0|Long mountain system along western South America. Aconcagua is its highest summit.
Relief|Rocky Mountains|−111.3|47.0|North American cordillera extending through Canada and the United States.
Relief|Alps|10.5|46.5|European mountain system across several countries, including France, Switzerland, Italy and Austria.
Relief|Kilimanjaro|37.35|−3.07|Africa’s highest mountain, in Tanzania.
Relief|Sahara|12.3|24.5|Expansive hot desert across northern Africa.
Relief|Gobi Desert|104.0|43.5|Cold desert and steppe region across Mongolia and northern China.
Relief|Great Dividing Range|149.5|−30.2|Eastern Australian highlands extending from Queensland toward Victoria.
Relief|Ural Mountains|59.4|60.2|Conventional segment of the boundary between Europe and Asia.
Relief|Atlas Mountains|−6.9|31.2|North-west African ranges across Morocco, Algeria and Tunisia.
Relief|Pamir Mountains|73.3|38.3|High Central Asian mountain knot, centred on eastern Tajikistan.
Water|Amazon Basin|−61.0|−3.0|Large equatorial drainage basin in South America; the Amazon flows into the Atlantic.
Water|Nile Delta|31.2|31.1|Nile distributaries reach the Mediterranean in northern Egypt.
Water|Congo Basin|22.0|−1.0|Equatorial African drainage basin. The Congo River flows into the Atlantic.
Water|Danube Delta|29.5|45.2|The Danube drains to the Black Sea through its delta.
Water|Mississippi Delta|−89.3|29.1|Mississippi River delta in Louisiana at the Gulf of Mexico.
Water|Yangtze Estuary|121.8|31.3|The Yangtze runs east across China to the East China Sea.
Water|Mekong Delta|105.8|10.2|Lower Mekong delta in Vietnam, a major agricultural region.
Water|Lake Baikal|108.1|53.5|Deep freshwater rift lake in Siberia, Russia.
Water|Caspian Sea|51.1|42.1|Large enclosed inland waterbody between Europe and Asia.
Water|Lake Victoria|33.0|−1.0|Large East African lake bordered by Uganda, Kenya and Tanzania.
Water|Great Lakes|−84.4|45.5|Five connected freshwater lakes shared by the United States and Canada.
Water|Mariana Trench|142.2|11.3|Western Pacific trench containing Challenger Deep.
Sites|Suez Canal|32.33|30.60|Egyptian canal linking the Mediterranean and Red Sea.
Sites|Panama Canal|−79.67|9.12|Central American canal connecting Atlantic and Pacific shipping routes.
Sites|Strait of Malacca|101.0|3.2|Important shipping passage between the Malay Peninsula and Sumatra.
Sites|Strait of Hormuz|56.45|26.55|Links the Persian Gulf with the Gulf of Oman.
Sites|Bab el-Mandeb|43.32|12.62|Connects the Red Sea and Gulf of Aden.
Sites|Strait of Gibraltar|−5.52|35.99|Narrow entrance connecting the Atlantic and Mediterranean.
Sites|Bosporus|29.05|41.13|Connects the Black Sea with the Sea of Marmara at Istanbul.
Sites|Bering Strait|−168.9|65.8|Separates Alaska and north-eastern Russia.
Sites|Cape of Good Hope|18.48|−34.36|South African headland on a major historical shipping route.
Sites|Great Barrier Reef|148.4|−18.4|Large coral reef system off Queensland, Australia.
Sites|Galápagos Islands|−90.5|−0.6|Ecuadorian Pacific islands associated with endemic wildlife and Darwin.
Sites|Greenwich|0|51.48|Location associated with the conventional prime meridian.
Sites|South Pole|0|−90|Southern end of Earth’s rotation axis, on Antarctica.
`.replaceAll('−', '-'));
  function routes(source) {
    return source.trim().split('\n').map(row => {
      const [name, description, coords] = row.split('|');
      return { type:'Water', name, description, route:coords.split(' ').map(pair => pair.split(',').map(Number)) };
    });
  }
  const maharashtraRoutes = routes(`
Godavari|Rises at Trimbak, then flows east past Nashik, Paithan and Nanded. A major east-flowing peninsular river.|73.53,19.94 73.79,19.99 74.16,20.00 74.63,19.90 75.37,19.48 75.85,19.37 76.74,19.12 77.32,19.15 77.74,18.90
Krishna|Rises near Mahabaleshwar and flows through Satara and Sangli toward Karnataka. The Koyna and Bhima join its basin.|73.66,17.93 73.95,17.98 74.08,17.71 74.18,17.28 74.38,17.03 74.55,16.87 74.70,16.69
Bhima|Rises near Bhimashankar and passes the Ujani reservoir and Pandharpur before reaching Karnataka.|73.54,19.07 73.97,18.90 74.23,18.65 74.61,18.50 75.11,18.07 75.33,17.68 76.01,17.36
Tapi (Tapti)|West-flowing river crossing Khandesh between the Satpura and southern uplands, then entering Gujarat.|76.19,21.16 75.80,21.13 75.59,21.18 75.12,21.28 74.84,21.33 74.40,21.44 73.98,21.46
Wardha–Pranhita|The Wardha joins the Wainganga to form the Pranhita, which joins the Godavari near Kaleshwaram.|78.15,21.36 78.13,21.06 78.04,20.67 78.32,20.22 78.75,19.79 79.05,19.73 79.80,19.59 79.98,19.16 79.91,18.81
Wainganga|The Wainganga flows south through eastern Vidarbha and joins the Wardha.|79.78,21.68 79.69,21.28 79.67,20.92 79.78,20.63 79.91,20.13 79.80,19.59
Koyna|Sahyadri river, reservoir and tributary of Krishna. It joins Krishna at Karad.|73.70,17.86 73.72,17.60 73.75,17.40 73.92,17.28 74.18,17.28
`);
  const indiaRoutes = routes(`
Ganga|From the Himalayan headwaters across the Northern Plains to the Ganga–Brahmaputra delta.|78.60,30.15 78.16,29.95 78.59,28.57 80.34,26.46 81.88,25.42 83.00,25.30 85.14,25.61 87.91,24.81 89.73,23.80
Brahmaputra|Flows as the Tsangpo in Tibet, Siang in Arunachal Pradesh, Brahmaputra in Assam and Jamuna in Bangladesh.|94.87,29.77 94.96,28.29 95.29,27.56 94.12,26.98 92.46,26.46 91.73,26.20 90.00,26.18 89.75,25.20 89.80,23.80
Indus|Transboundary river rising on the Tibetan Plateau, crossing Ladakh and flowing through Pakistan to the Arabian Sea.|81.35,31.15 79.92,32.65 78.43,33.55 77.57,34.08 76.42,34.78 74.59,35.58 72.84,34.19 71.08,31.23 68.62,27.56 67.55,24.25
Narmada|Flows west from Amarkantak through central India into the Gulf of Khambhat.|81.76,22.67 80.40,22.83 79.92,23.10 78.54,22.94 77.40,22.68 75.49,22.16 74.09,21.97 72.57,21.66
Tapi (Tapti)|West-flowing river from the Satpura region through Khandesh and Surat.|78.28,21.77 77.20,21.35 76.19,21.16 75.12,21.28 73.98,21.46 72.84,21.19 72.64,21.08
Godavari|From the Western Ghats in Maharashtra to the Bay of Bengal delta in Andhra Pradesh.|73.53,19.94 74.63,19.90 75.37,19.48 77.32,19.15 78.54,18.88 79.94,18.80 80.89,17.68 81.78,17.00 82.34,16.64
Krishna|Flows from the Western Ghats through the Deccan to the Bay of Bengal.|73.66,17.93 74.18,17.28 74.55,16.87 75.88,16.34 77.20,16.39 78.85,16.11 79.28,16.58 80.64,16.51 81.06,15.82
Kaveri (Cauvery)|From Talakaveri in the Western Ghats to the Tamil Nadu delta.|75.49,12.39 76.67,12.39 77.28,12.29 77.79,11.75 77.90,11.32 78.16,11.06 78.69,10.84 79.42,11.02 79.85,11.13
Mahanadi|From the highlands of Chhattisgarh through Hirakud and coastal Odisha.|81.90,20.26 81.92,21.05 83.23,21.73 83.87,21.52 84.54,21.05 85.23,20.45 85.86,20.47 86.73,20.28
`);
  window.ATLAS_DETAILS = {
    maharashtra:{ regions:maharashtra, features:[...maharashtraPoints, ...maharashtraRoutes] },
    india:{ regions:india, features:[...indiaPoints, ...indiaRoutes] },
    world:{ regions:{}, features:worldPoints }
  };
}
