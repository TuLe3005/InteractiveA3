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

 
    document.addEventListener('keydown', (event) => {
        const key = event.key.toLowerCase();

        if (key === 'x') {
            goToPage('main.html');
        } else if (key === 'i') {
            goToPage('info.html');
        }
    });
});