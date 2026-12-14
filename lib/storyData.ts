export interface StoryEntry {
    img: string;
    farmer: string;
    process: string;
    harvest: string;
    altitude: string;
    region: string;
    story: string;
}

export const STORY_DATA: Record<string, StoryEntry> = {
    'coffee-001': {
        img: 'https://images.unsplash.com/photo-1547364357-6998ce7d4c02?q=85&w=2400&auto=format&fit=crop',
        farmer: 'Ibu Rahmah',
        process: 'Giling Basah',
        harvest: 'September - Mei',
        altitude: '1.450 MDPL',
        region: 'Dataran Tinggi Aceh',
        story: `Di dataran tinggi Takengon yang berkabut, di mana udaranya sejuk dan tanahnya gelap oleh nutrisi vulkanik, biji kopi Arabika Gayo memulai perjalanannya. Ini bukan sekadar pertanian; ini adalah ritual yang diwariskan dari generasi ke generasi masyarakat Gayo. Menggunakan metode unik 'Giling Basah', biji kopi ini mengembangkan karakteristik kekentalan yang legendaris dan catatan rasa rempah khas bumi yang tidak diragukan lagi sangat kental dengan nuansa Indonesia. Setiap tegukan adalah bukti ketangguhan para petani yang merawat kebun-kebun ini di bawah bayang-bayang gunung Burni Telong.`
    },
    'coffee-002': {
        img: 'https://images.unsplash.com/photo-1524350876685-274059332603?q=80&w=2071&auto=format&fit=crop',
        farmer: 'Pak Nyoman',
        process: 'Cuci Penuh (Full Washed)',
        harvest: 'Juni - September',
        altitude: '1.200 MDPL',
        region: 'Kintamani, Bali',
        story: `Di bawah pengawasan Gunung Batur, pohon kopi Kintamani tumbuh berdampingan dengan kebun jeruk, menyerap keharuman minyak tersebut hingga ke akarnya. Sistem irigasi Subak, sebuah warisan dunia UNESCO, mengairi tanah ini, menghubungkan hal spiritual dengan hal fisik. Pak Nyoman memperlakukan setiap ceri kopi sebagai persembahan kepada para dewa. Hasilnya adalah secangkir kopi yang mendobrak profil tradisional kopi Indonesia yang lazimnya tebal—sebagai gantinya, kopi ini berprofil cerah, dengan keasaman citrus yang menyegarkan, dan menari secara harmonis dengan rasa manis guka merah.`
    },
    'coffee-003': {
        img: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=1956&auto=format&fit=crop',
        farmer: 'Ambe\' Datu',
        process: 'Cuci Basah (Toraja Washed)',
        harvest: 'Mei - Agustus',
        altitude: '1.600 MDPL',
        region: 'Tana Toraja, Sulawesi',
        story: `Tinggi di pegunungan surga Sulawesi, masyarakat Toraja hidup dengan filosofi Aluk Todolo. Kopi di sini ditanam di lereng-lereng curam dan berkabut yang menuntut kerja keras fisik luar biasa untuk memanennya. Biji kopi ini dikenal karena kedalamannya yang berkarakter kuat—kekentalannya seperti sirup yang pekat, dengan rincian aroma cokelat hitam dan rempah-rempah hutan. Meminum Toraja Kalosi ibarat mencicipi misteri kuno dari tanah raja-raja samawi.`
    },
    'coffee-004': {
        img: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=2000&auto=format&fit=crop',
        farmer: 'Pak Burhan',
        process: 'Pencucian Basah (Washed)',
        harvest: 'Juni - September',
        altitude: '1.500 MDPL',
        region: 'Latimojong, Sulawesi Selatan',
        story: `Tersembunyi di pegunungan terpencil Latimojong, kopi ini masih menjadi rahasia yang tersimpan rapat di antara para penikmat kopi. Angin kencang dan malam yang dingin memperlambat pematangan biji kopi, menghasilkan profil rasa yang luar biasa kompleks. Anda dapat menantikan aroma nangka yang semarak berpadu erat dengan nada herbal yang pekat dan sedikit sentuhan rempah cokelat.`
    },
    'coffee-005': {
        img: 'https://images.unsplash.com/photo-1498804103079-a6351b050096?q=80&w=2000&auto=format&fit=crop',
        farmer: 'Ompung Yosef',
        process: 'Cuci Penuh (Fully Washed)',
        harvest: 'Mei - Agustus',
        altitude: '1.300 MDPL',
        region: 'Manggarai, Flores',
        story: `Berasal dari lembah bersejarah Colol di Flores, tempat kopi pertama kali diperkenalkan oleh Belanda pada tahun 1930-an. Iklim mikro yang khas di kawasan ini menghasilkan racikan kopi yang seolah menari di langit-langit mulut. Perpaduan purna antara serai, jeruk manis, dan aroma bunga yang mekar berseri siap menanti Anda dalam koleksi langka ini.`
    },
    'coffee-006': {
        img: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=2000&auto=format&fit=crop',
        farmer: 'Bapak Harahap',
        process: 'Setengah Dicuci (Semi-Washed)',
        harvest: 'September - Desember',
        altitude: '1.400 MDPL',
        region: 'Sipirok, Sumatera Utara',
        story: `Terselip di balik kemasyhuran rekannya kopi Mandheling, Arabika Sipirok adalah pahlawan tanpa tanda jasa dari Sumatera Utara. Kopi ini menawarkan secangkir persembahan yang sangat bersih dan cermelng sembari mempertahankan palung kedalaman berlandaskan rona khas dari biji-bijian Sumatera. Sesaplah dan temukan aroma kayu cedar murni yang berlapis manisnya tembakau dan mangga kering.`
    },
    'coffee-007': {
        img: 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?q=80&w=2000&auto=format&fit=crop',
        farmer: 'Mbak Indah',
        process: 'Natural',
        harvest: 'Juli - Oktober',
        altitude: '1.100 MDPL',
        region: 'Gn. Dempo, Sumatera Selatan',
        story: `Ditanam di tepian curam vulkanik Gunung Dempo yang sangat subur, kopi ini mendobrak ekspektasi kopi pulau Sumatera yang acap kali beraroma tanah. Proses natural secara menakjubkan memperkuat sensasi rasa buah ceri sembari mempertahankan dasar kekacangan yang intens. Keseluruhan petualangan ini berpuncak pada rasa manis bak cairan molase yang bertahan dengan elok di tegukan akhir.`
    },
    'coffee-008': {
        img: 'https://images.unsplash.com/photo-1522120378538-41fb9564bc75?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
        farmer: 'Kang Asep',
        process: 'Proses Madu (Honey Process)',
        harvest: 'Juni - September',
        altitude: '1.650 MDPL',
        region: 'Papandayan, Jawa Barat',
        story: `Momentum kebangkitan kopi Jawa Barat mencapai puncak presisinya di Gunung Papandayan. Dibudidayakan di ketinggian yang ekstrem, benih kopi dari dataran bersahaja ini mengemas karakter keasaman berkilau yang tanpa cacat serta kepekatan yang menyerupai seduhan ramuan teh hitam kuno kelas atas. Seduhannya bersinar membawakan padu rupa rasa apel hijau yang renyah serta kelembutan rasa manis dari madu.`
    },
    'coffee-009': {
        img: 'https://images.unsplash.com/photo-1611162458324-aae1eb4129a4?q=80&w=2000&auto=format&fit=crop',
        farmer: 'Pace Yafet',
        process: 'Giling Basah (Wet Hulled)',
        harvest: 'Mei - Agustus',
        altitude: '1.800 MDPL',
        region: 'Pegunungan Bintang, Papua',
        story: `Ditumbuhkan dari salah satu sabuk bumi paling rahasia dan sulit diakses di gugusan Indonesia timur, kopi Pegunungan Bintang memproyeksikan mahakarya alam yang tak tertandingi kejayaannya. Lahir jauh di pedalaman hutan lindung tropis tanpa satu pun intervensi bahan kimia sintetik, suguhan ini akan memberikan sensasi rasa bernuansa pertiwi yang paling mendasar. Cita rasa keaslian ini dipatri menjadi cokelat hitam pekat dan wibawa karakter hutan purba.`
    },
    'coffee-010': {
        img: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=2000&auto=format&fit=crop',
        farmer: 'Mbah Karto',
        process: 'Pencucian Basah (Washed)',
        harvest: 'Mei - Juli',
        altitude: '1.850 MDPL',
        region: 'Sumbing-Sindoro, Jawa Tengah',
        story: `Dengan ketangguhan agraris, tetumbuhan kopi ini ditanam di sepanjang dataran terjal di antara dua puncak kembar mistis Sumbing dan Sindoro. Cuaca ekstrem serta minimnya ruang napas oksigen justru memberkati percepatan kemanisan buah, mewujudkan proses penimbunan glukosa nabati kelas atas yang kompleks. Hasil taksirannya adalah secangkir rasa hangat yang halus, konstan, dan didambakan oleh penggemar karamel, vanili, serta kemirian kacang bundar hazelnut.`
    },
    'coffee-011': {
        img: 'https://images.unsplash.com/photo-1690983326555-8b8e27843a32?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
        farmer: 'Ibu Fatimah',
        process: 'Setengah Dicuci (Semi-Washed)',
        harvest: 'September - Desember',
        altitude: '1.200 MDPL',
        region: 'Rejang Lebong, Bengkulu',
        story: `Meski kerabat dari provinsi pesisir barat pulau Sumatera sering terkesan sebagai pemain cadangan yang pasif pada lanskap kopi nasional, Rejang Lebong rupanya memendam perbendaharaan rasa eksotis yang jauh dari predikat remeh. Dirawat dan dipupuk melalui dekomposisi dari pohon-pohon uzur dan ekosistem rimba yang asri, mahakarya ini kembali membangkitkan keagungan rempah Kepulauan dengan pancaran cengkeh dan kapulaga, sebelum sirna melebur dengan biji cokelat kasar.`
    },
    'coffee-012': {
        img: 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=2000&auto=format&fit=crop',
        farmer: 'Uda Rizal',
        process: 'Natural Anaerobik',
        harvest: 'Oktober - Januari',
        altitude: '1.500 MDPL',
        region: 'Gunung Talang, Sumatera Barat',
        story: `Berbagi naungan atmosfer dataran tinggi adat spiritual orang Minangkabau dengan gema letupan dari Gunung Marapi, topografi unik pegunungan Talang memberdayakan skema iklim mikro yang berfokus ke arah manifestasi cita rasa dominasi kelompok buah-buahan organik. Berkat kecermatan mumpuni pengolahan tanpa oksigenasi, wangi buah *stone-fruit* dapat digandakan sedemikian hebatnya hingga menghasilkan pusaran yang berpadanan genit kelembutan serbuk lebah.`
    },
    'coffee-013': {
        img: 'https://images.unsplash.com/photo-1561766858-62033ae40ec3?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
        farmer: 'Pak Hendra',
        process: 'Maserasi Karbonat',
        harvest: 'Mei - Agustus',
        altitude: '1.350 MDPL',
        region: 'Bukit Kaba, Bengkulu',
        story: `Sebuah kebanggaan dari ladang komunal rakyat yang membentang memagari wilayah perlindungan margasatwa Bukit Kaba. Edisi kopi pamungkas ini menjelma perintis garda terdepan rekayasa agrikultur modern; bermodalkan proses rendaman karbondioksida (maserasi karbonat). Temu penemuan inovasi metode pasca panen ekstensif ini, menyulap profil kopi agar dapat membekaskan akhir sentapan minuman ultra bersih berbalut nuansa susu dan kegurihan sangrai kacang almon.`
    }
};
