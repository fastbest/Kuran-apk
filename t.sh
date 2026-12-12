set +e
UA="Mozilla/5.0 (Linux; Android 14)"
h(){ curl -sfL -A "$UA" --max-time 30 "$1" 2>/dev/null | md5sum | cut -c1-10; }
E=https://everyayah.com/data; M=https://mirrors.quranicaudio.com/everyayah
for d in Alafasy_128kbps Ibrahim_Akhdar_32kbps MaherAlMuaiqly128kbps Abdul_Basit_Murattal_192kbps Husary_128kbps Minshawy_Murattal_128kbps Saood_ash-Shuraym_128kbps Abu_Bakr_Ash-Shaatree_128kbps Hani_Rifai_192kbps Mohammad_al_Tablaway_128kbps Abdul_Basit_Mujawwad_128kbps Minshawy_Mujawwad_192kbps Husary_Muallim_128kbps Abdurrahmaan_As-Sudais_192kbps Yasser_Ad-Dussary_128kbps Nasser_Alqatami_128kbps Ghamadi_40kbps Hudhaify_128kbps Muhammad_Ayyoub_128kbps Muhammad_Jibreel_128kbps Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net Salaah_AbdulRahman_Bukhatir_128kbps Abdullah_Basfar_192kbps Khaalid_Abdullaah_al-Qahtaanee_192kbps Salah_Al_Budair_128kbps Muhsin_Al_Qasim_192kbps Abdullaah_3awwaad_Al-Juhaynee_128kbps Fares_Abbad_64kbps Akram_AlAlaqimy_128kbps Mustafa_Ismail_48kbps Ali_Jaber_64kbps Yaser_Salamah_128kbps aziz_alili_128kbps Husary_128kbps_Mujawwad Abdullah_Matroud_128kbps Ahmed_Neana_128kbps Ali_Hajjaj_AlSuesy_128kbps Karim_Mansoori_40kbps khalefa_al_tunaiji_64kbps mahmoud_ali_al_banna_32kbps Muhammad_AbdulKareem_128kbps Nabil_Rifa3i_48kbps Parhizgar_48kbps Sahl_Yassin_128kbps warsh/warsh_Abdul_Basit_128kbps warsh/warsh_ibrahim_aldosary_128kbps warsh/warsh_yassin_al_jazaery_64kbps; do
 a=$(h $E/$d/002255.mp3); b=$(h $M/$d/002255.mp3); c=$(h $M/$d/114006.mp3)
 echo "EA $d e=$a m=$b m114=$c"
done
# alquran.cloud / islamic.network (ayet numarasi 262 = 2:255)
for e in ar.alafasy ar.husary ar.minshawi ar.abdulbasitmurattal ar.shaatree ar.hudhaify ar.ahmedajamy ar.mahermuaiqly ar.muhammadayyoub ar.muhammadjibreel ar.saoodshuraym ar.abdurrahmaansudais ar.hanirifai ar.abdullahbasfar ar.husarymujawwad ar.minshawimujawwad ar.ibrahimakhbar ar.parhizgar ar.abdulsamad; do
 for br in 128 64 192 48 32; do x=$(h https://cdn.islamic.network/quran/audio/$br/$e/262.mp3); [ "$x" != "d41d8cd98f" ] && { echo "IN $e $br $x"; break; }; done
done
for q in Alafasy AbdulBaset/Murattal AbdulBaset/Mujawwad Husary Husary/Muallim Minshawi/Murattal Minshawi/Mujawwad Sudais Shatri Rifai Shuraym; do echo "QF $q $(h https://verses.quran.foundation/$q/mp3/002255.mp3)"; done
