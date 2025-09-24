document.addEventListener('DOMContentLoaded', () => {

gsap.from('.logo', {
    opacity: 0, 
    duration: 3, 
})

gsap.from('h2', {
    opacity: 0, 
    delay: 3, 
    duration: 3, 
})

gsap.from('p', {
    opacity: 0, 
    delay: 5, 
    duration: 3, 
})


gsap.to('body', { 
        duration: 3, 
        opacity: 1,   
        ease: 'power2.inOut' 
    });

    function goToPage(url) {
        sessionStorage.setItem('hasVisitedIndex', 'true');
        gsap.to('body', {
            duration: 3,
            opacity: 0,
            ease: 'power2.inOut',
            onComplete: () => {
                window.location.href = url;
            }
        });
    }

    // Lắng nghe sự kiện nhấn phím
    document.addEventListener('keydown', (event) => {
        // Chuyển ký tự nhập vào thành chữ thường để đảm bảo hoạt động với cả 'i' và 'I'
        const key = event.key.toLowerCase();

        if (key === 'x') {
            // Gọi hàm chuyển trang với URL mong muốn
            goToPage('main.html');
        } else if (key === 'i') {
            // Gọi hàm chuyển trang đến info.html khi nhấn phím 'I'
            goToPage('info.html');
        }
    });
});