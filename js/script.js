document.addEventListener('DOMContentLoaded', () => {

    // === 1. АНИМАЦИИ ПРИ ПРОКРУТКЕ (ИСПРАВЛЕНО) ===
    // Находим все карточки и блоки чата и добавляем им класс reveal
    const sections = document.querySelectorAll('.about__card, .anatomy__step, .generator__wrapper, .chat');
    sections.forEach(sec => sec.classList.add('reveal'));

    function revealOnScroll() {
        const windowHeight = window.innerHeight;
        const elementVisible = 100; // Порог видимости

        document.querySelectorAll('.reveal').forEach((element) => {
            const elementTop = element.getBoundingClientRect().top;
            if (elementTop < windowHeight - elementVisible) {
                element.classList.add('active'); // Эта команда делает их видимыми!
            }
        });
    }
    
    // Запускаем проверку при скролле и сразу при загрузке страницы
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll();


    // === 2. ГЕНЕРАТОР С ЭФФЕКТОМ "ПЕЧАТИ" ===
    const roleSelect = document.getElementById('sel-role');
    const taskSelect = document.getElementById('sel-task');
    const contextSelect = document.getElementById('sel-context');
    const formatSelect = document.getElementById('sel-format');
    const resultText = document.getElementById('result-text');
    const copyBtn = document.getElementById('copy-btn');
    
    let typingInterval;

    function generatePrompt() {
        const finalPrompt = `Действуй как: ${roleSelect.value}.\nТвоя задача: ${taskSelect.value}.\nКонтекст: ${contextSelect.value}.\nФормат ответа: в виде ${formatSelect.value}.`;
        
        clearInterval(typingInterval);
        resultText.innerHTML = ''; 
        
        let i = 0;
        const textSpan = document.createElement('span');
        const cursorSpan = document.createElement('span');
        cursorSpan.className = 'cursor';
        
        resultText.appendChild(textSpan);
        resultText.appendChild(cursorSpan);

        typingInterval = setInterval(() => {
            if (i < finalPrompt.length) {
                if (finalPrompt.charAt(i) === '\n') {
                    textSpan.innerHTML += '<br>';
                } else {
                    textSpan.innerHTML += finalPrompt.charAt(i);
                }
                i++;
            } else {
                clearInterval(typingInterval);
            }
        }, 20); 
    }

    const selects = [roleSelect, taskSelect, contextSelect, formatSelect];
    selects.forEach(select => {
        select.addEventListener('change', generatePrompt);
    });

    generatePrompt();


    // === 3. КНОПКА КОПИРОВАНИЯ ===
    copyBtn.addEventListener('click', () => {
        const textToCopy = resultText.innerText;
        
        navigator.clipboard.writeText(textToCopy).then(() => {
            const originalText = copyBtn.innerText;
            copyBtn.innerText = "✅ Скопировано в буфер";
            copyBtn.style.background = "#10b981";
            copyBtn.style.boxShadow = "0 0 20px rgba(16, 185, 129, 0.4)";
            
            setTimeout(() => {
                copyBtn.innerText = originalText;
                copyBtn.style.background = "var(--accent)";
                copyBtn.style.boxShadow = "0 0 20px var(--accent-glow)";
            }, 2500);
        });
    });

    // === 4. ПЛАВНАЯ ПРОКРУТКА ПО МЕНЮ ===
    document.querySelectorAll('.nav a, .hero a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if(targetSection) {
                window.scrollTo({
                    top: targetSection.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

        // === 5. ИНТЕРАКТИВНАЯ НЕЙРОСЕТЬ (CANVAS) ===
    const canvas = document.getElementById('neural-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width, height;
        let particles = [];
        
        // Позиция мышки
        let mouse = { x: null, y: null, radius: 150 };

        window.addEventListener('mousemove', (e) => {
            mouse.x = e.x;
            mouse.y = e.y;
        });

        // Настройка размера под экран
        function resize() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = canvas.parentElement.clientHeight;
        }
        window.addEventListener('resize', resize);
        resize();

        // Создаем точки (частицы)
        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 1; // Скорость по X
                this.vy = (Math.random() - 0.5) * 1; // Скорость по Y
                this.radius = Math.random() * 2 + 1; // Размер точки
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                // Отталкивание от краев экрана
                if (this.x < 0 || this.x > width) this.vx *= -1;
                if (this.y < 0 || this.y > height) this.vy *= -1;

                // Взаимодействие с мышкой (точки убегают от курсора)
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < mouse.radius) {
                    const forceDirectionX = dx / distance;
                    const forceDirectionY = dy / distance;
                    const force = (mouse.radius - distance) / mouse.radius;
                    this.x -= forceDirectionX * force * 3;
                    this.y -= forceDirectionY * force * 3;
                }
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(139, 92, 246, 0.8)'; // Фиолетовый цвет
                ctx.fill();
            }
        }

        // Заполняем массив частицами
        function initParticles() {
            particles = [];
            let numberOfParticles = (width * height) / 15000; // Количество зависит от размера экрана
            for (let i = 0; i < numberOfParticles; i++) {
                particles.push(new Particle());
            }
        }

        // Анимация и соединение линиями
        function animate() {
            ctx.clearRect(0, 0, width, height);
            
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();

                // Ищем соседей для соединения линией
                for (let j = i; j < particles.length; j++) {
                    let dx = particles[i].x - particles[j].x;
                    let dy = particles[i].y - particles[j].y;
                    let distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 120) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(59, 130, 246, ${1 - distance/120})`; // Синие линии, прозрачность зависит от дистанции
                        ctx.lineWidth = 1;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animate);
        }

        initParticles();
        animate();
    }
});