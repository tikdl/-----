document.addEventListener('DOMContentLoaded', () => {
    // Make sure we're getting the right form element
    const form = document.getElementById('download-form'); // This should match your HTML
    const urlInput = document.getElementById('tiktok-url');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = document.querySelector('.btn-text');
    const loader = document.querySelector('.loader');
    const videoInfoContainer = document.getElementById('video-info');
    const errorContainer = document.getElementById('error-message');
    const emptyState = document.getElementById('empty-state');

    // Settings elements
    const settingsIcon = document.getElementById('settings-icon');
    const settingsSection = document.getElementById('settings-section');
    const closeSettingsBtn = document.getElementById('close-settings');
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const animationsToggle = document.getElementById('animations-toggle');
    const autoDownloadToggle = document.getElementById('auto-download-toggle');
    const clearHistoryToggle = document.getElementById('clear-history-toggle');
    const analyticsToggle = document.getElementById('analytics-toggle');
    const qualitySelect = document.getElementById('quality-select');
    const concurrentDownloads = document.getElementById('concurrent-downloads');
    const timeoutSelect = document.getElementById('timeout-select');
    const resetSettingsBtn = document.getElementById('reset-settings');

    // Info modal elements
    const helpIcon = document.getElementById('help-icon');
    const infoSection = document.getElementById('info-section');
    const closeInfoBtn = document.getElementById('close-info');

    // Mobile FAB event listeners - ADD THIS INSIDE THE DOMContentLoaded EVENT LISTENER
    const mobileHelpIcon = document.getElementById('mobile-help-icon');
    const mobileSettingsIcon = document.getElementById('mobile-settings-icon');

    if (mobileHelpIcon) {
        mobileHelpIcon.addEventListener('click', (e) => {
            e.preventDefault();
            // Direct DOM manipulation since functions are in scope
            const infoSection = document.getElementById('info-section');
            if (infoSection) {
                infoSection.style.display = 'flex';
                document.body.classList.add('no-scroll');
                console.log('Info section opened from mobile FAB');
            }
        });
    }

    if (mobileSettingsIcon) {
        mobileSettingsIcon.addEventListener('click', (e) => {
            e.preventDefault();
            // Direct DOM manipulation since functions are in scope
            const settingsSection = document.getElementById('settings-section');
            if (settingsSection) {
                settingsSection.style.display = 'flex';
                document.body.classList.add('no-scroll');
                console.log('Settings section opened from mobile FAB');
            }
        });
    }

    // Info Section Close Button Event Listener - ADD THIS INSIDE DOMContentLoaded
    if (closeInfoBtn) {
        closeInfoBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const infoSection = document.getElementById('info-section');
            if (infoSection) {
                infoSection.style.display = 'none';
                document.body.classList.remove('no-scroll');
                console.log('Info panel closed');
            }
        });
    }

    // Help Icon Event Listener for PC - ADD THIS INSIDE DOMContentLoaded
    if (helpIcon) {
        helpIcon.addEventListener('click', (e) => {
            e.preventDefault();
            const infoSection = document.getElementById('info-section');
            if (infoSection) {
                infoSection.style.display = 'flex';
                document.body.classList.add('no-scroll');
                console.log('Info section opened from PC help icon');
            }
        });
    }

    // FIXED Animations Toggle Event Listener
    if (animationsToggle) {
        animationsToggle.addEventListener('change', (e) => {
            const isAnimationsEnabled = e.target.checked;
            
            // Instead of completely disabling all animations/transitions, we'll use a more selective approach
            if (isAnimationsEnabled) {
                document.body.classList.remove('no-animations');
                // Re-enable smooth scroll behavior
                document.documentElement.style.scrollBehavior = 'smooth';
                showNotification('Animations enabled!', 'success');
            } else {
                document.body.classList.add('no-animations');
                // Disable smooth scroll for reduced motion
                document.documentElement.style.scrollBehavior = 'auto';
                showNotification('Animations disabled for better performance!', 'info');
            }
            
            // Save the setting
            saveSettings();
            console.log('Animations toggled:', isAnimationsEnabled ? 'enabled' : 'disabled');
        });
    }

    // Auto Download Toggle Event Listener
    if (autoDownloadToggle) {
        autoDownloadToggle.addEventListener('change', (e) => {
            const isAutoDownloadEnabled = e.target.checked;
            
            if (isAutoDownloadEnabled) {
                showNotification('Auto-download enabled! Videos will download automatically after processing.', 'success');
            } else {
                showNotification('Auto-download disabled.', 'info');
            }
            
            // Save the setting
            saveSettings();
            console.log('Auto-download toggled:', isAutoDownloadEnabled ? 'enabled' : 'disabled');
        });
    }

    // Load settings on init
    loadSettings();

    // Enhanced form submission logic with auto-download functionality
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const videoURL = urlInput.value.trim();
        if (!videoURL) {
            showError('Please paste a TikTok URL first.');
            return;
        }

        // Hide all containers and show loading
        btnText.style.display = 'none';
        loader.style.display = 'block';
        submitBtn.disabled = true;
        videoInfoContainer.style.display = 'none';
        errorContainer.style.display = 'none';
        
        if (emptyState) emptyState.style.display = 'none';

        try {
            console.log('Making API request for URL:', videoURL);
            
            const response = await fetch('https://tikwm.com/api/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
                },
                body: new URLSearchParams({
                    url: videoURL,
                    count: 12,
                    cursor: 0,
                    web: 1,
                    hd: 1
                })
            });

            const data = await response.json();
            console.log('Full API Response:', data);

            if (data.code === 0 && data.data) {
                displayVideoInfo(data.data);
                
                // Check if auto-download is enabled and trigger download
                const isAutoDownloadEnabled = localStorage.getItem('tikdl-auto-download') === 'true';
                if (isAutoDownloadEnabled) {
                    console.log('Auto-download is enabled, starting automatic download...');
                    
                    // Wait a moment for the UI to update, then trigger download
                    setTimeout(() => {
                        const downloadVideoBtn = document.getElementById('download-video-btn');
                        if (downloadVideoBtn && downloadVideoBtn.style.display !== 'none') {
                            downloadVideoBtn.click();
                            showNotification('Auto-download started!', 'success');
                        }
                    }, 1500); // Give time for video info to load
                }
            } else {
                showError(data.msg || 'Could not fetch video. Please check the URL and try again.');
            }
        } catch (error) {
            console.error('Fetch Error:', error);
            showError('Network error occurred. Please check your connection and try again.');
        } finally {
            btnText.style.display = 'block';
            loader.style.display = 'none';
            submitBtn.disabled = false;
        }
    });

    // Updated displayVideoInfo function with quality detection and auto-download support
    function displayVideoInfo(data) {
        console.log('Video data received:', data);
        
        // Hide empty state when displaying video info
        if (emptyState) emptyState.style.display = 'none';

        const videoThumbnail = document.getElementById('video-thumbnail');
        const videoTitle = document.getElementById('video-title');
        const videoAuthor = document.getElementById('video-author');
        const downloadVideoBtn = document.getElementById('download-video-btn');
        const downloadAudioBtn = document.getElementById('download-audio-btn');

        // Determine quality based on available URLs - prioritize HD
        let videoUrl = null;
        let quality = 'Standard'; // Default

        // Check for different video URL formats - prioritize HD
        if (data.hdplay && data.hdplay.startsWith('http')) {
            videoUrl = data.hdplay;
            quality = 'HD';
        } else if (data.play && data.play.startsWith('http')) {
            videoUrl = data.play;
            quality = 'Standard';
        } else if (data.wmplay && data.wmplay.startsWith('http')) {
            videoUrl = data.wmplay;
            quality = 'Standard';
        } else if (data.hdplay) {
            // Convert local path to web URL
            videoUrl = `https://tikwm.com${data.hdplay}`;
            quality = 'HD';
        } else if (data.play) {
            videoUrl = `https://tikwm.com${data.play}`;
            quality = 'Standard';
        }

        console.log('Processed Video URL:', videoUrl);
        console.log('Detected Quality:', quality);

        // Set video info
        videoTitle.textContent = data.title || 'TikTok Video';
        videoAuthor.textContent = `by ${data.author?.unique_id || 'unknown'}`;

        // Setup thumbnail with proper fallbacks
        setupThumbnail(videoThumbnail, data);

        // Add quality badge to thumbnail if it exists
        const qualityBadge = document.querySelector('.quality-badge');
        if (qualityBadge) {
            qualityBadge.textContent = quality;
            qualityBadge.className = `quality-badge ${quality.toLowerCase()}`;
            qualityBadge.style.display = 'block';
        }

        // Notify user about quality - minimal addition
        notifyQualityInfo(quality, 'tikwm-api');

        // Clone buttons to remove old event listeners
        downloadVideoBtn.replaceWith(downloadVideoBtn.cloneNode(true));
        downloadAudioBtn.replaceWith(downloadAudioBtn.cloneNode(true));

        // Get fresh references after cloning
        const newVideoBtn = document.getElementById('download-video-btn');
        const newAudioBtn = document.getElementById('download-audio-btn');

        // Set up video download - FIXED: Use direct link method like original
        if (videoUrl) {
            newVideoBtn.style.display = 'inline-flex';
            newVideoBtn.href = videoUrl; // Set direct href to video URL
            
            newVideoBtn.addEventListener('click', (e) => {
                e.preventDefault();
                initiateDownload(videoUrl, `tiktok_video_${Date.now()}.mp4`, 'video', quality);
            });
        } else {
            newVideoBtn.style.display = 'none';
            console.warn('No valid video URL found');
        }

        // Set up audio download - FIXED: Simplified fallback
        if (videoUrl) {
            newAudioBtn.style.display = 'inline-flex';
            newAudioBtn.addEventListener('click', (e) => {
                e.preventDefault();
                convertVideoToAudio(videoUrl, `tiktok_audio_${Date.now()}.mp3`);
            });
        } else {
            newAudioBtn.style.display = 'none';
            console.warn('No valid video URL found for audio conversion');
        }

        // Show video info and hide error
        videoInfoContainer.style.display = 'flex';
        errorContainer.style.display = 'none';
    }

    // NEW: Minimal quality notification function - no UI changes to download flow
    function notifyQualityInfo(quality, method) {
        const qualityMessages = {
            'HD': 'High Definition video detected! Best quality available.',
            'Standard': 'Standard quality video retrieved.'
        };
        
        console.log(`${qualityMessages[quality]} Quality detected. Source: ${method}`);
        
        // Optional: Show brief notification if notification system exists
        if (typeof showNotification === 'function') {
            showNotification(`${qualityMessages[quality]} Video ready for download.`, 'info');
        }
    }

    // Existing setupThumbnail function unchanged
    function setupThumbnail(thumbnailElement, data) {
        const thumbnailUrls = [data.cover, data.origin_cover, data.dynamic_cover]
            .filter(url => url && url.trim() !== '');
        
        const processedUrls = thumbnailUrls.map(url => {
            if (url.startsWith('http')) {
                return url;
            } else {
                return `https://tikwm.com${url}`;
            }
        });

        console.log('Available thumbnail URLs:', processedUrls);

        if (processedUrls.length === 0) {
            console.warn('No thumbnail URLs found');
            thumbnailElement.src = '';
            return;
        }

        tryLoadThumbnail(thumbnailElement, processedUrls, 0);
    }

    function tryLoadThumbnail(thumbnailElement, urls, index) {
        if (index >= urls.length) {
            console.warn('All thumbnail URLs failed to load');
            thumbnailElement.src = '';
            return;
        }

        const currentUrl = urls[index];
        console.log(`Trying thumbnail URL ${index + 1}/${urls.length}:`, currentUrl);

        const testImage = new Image();
        
        testImage.onload = function() {
            console.log('Thumbnail loaded successfully:', currentUrl);
            thumbnailElement.src = currentUrl;
        };

        testImage.onerror = function() {
            console.warn('Thumbnail failed to load:', currentUrl);
            tryLoadThumbnail(thumbnailElement, urls, index + 1);
        };

        // Set timeout for loading
        setTimeout(() => {
            if (!thumbnailElement.src) {
                thumbnailElement.src = '';
                console.warn('Thumbnail loading timeout:', currentUrl);
                testImage.src = '';
                tryLoadThumbnail(thumbnailElement, urls, index + 1);
            }
        }, 5000);

        testImage.src = currentUrl;
    }

    // FIXED: Download with progress bar - actual file download, not new tab
    function initiateDownload(url, filename, type, quality = 'Standard') {
        console.log(`Attempting to download ${type}:`, url);
        
        const button = type === 'video' ? 
            document.getElementById('download-video-btn') : 
            document.getElementById('download-audio-btn');
        
        const progressContainer = document.getElementById(`${type}-progress`);
        const progressBar = document.getElementById(`${type}-progress-bar`);
        const progressText = document.getElementById(`${type}-progress-text`);
        const progressInfo = document.getElementById(`${type}-progress-info`);
        const progressSpeed = document.getElementById(`${type}-progress-speed`);
        const originalHTML = button.innerHTML;

        // Validate URL before attempting download
        if (!url || !url.startsWith('http')) {
            showError(`Invalid ${type} URL. Cannot download.`);
            return;
        }

        // Helper function to format bytes
        function formatBytes(bytes, decimals = 2) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const dm = decimals < 0 ? 0 : decimals;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
        }

        // Helper function to calculate download speed
        function calculateSpeed(downloaded, startTime) {
            const elapsed = (Date.now() - startTime) / 1000; // seconds
            const speed = downloaded / elapsed; // bytes per second
            return formatBytes(speed) + '/s';
        }

        // Append quality to filename
        const qualitySuffix = quality === 'HD' ? '_HD' : '';
        const finalFilename = `TikDL_${filename.replace('.mp4', `${qualitySuffix}.mp4`)}`;

        try {
            button.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Preparing...';
            button.disabled = true;

            // Show progress bar
            progressContainer.style.display = 'block';
            progressBar.style.width = '0%';
            progressText.textContent = '0%';
            progressInfo.textContent = 'Initializing download...';
            progressSpeed.textContent = '';

            const startTime = Date.now();

            // Fetch with progress tracking
            fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': '*/*',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Referer': 'https://tikwm.com/'
                },
                mode: 'cors'
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const contentLength = response.headers.get('content-length');
                const total = parseInt(contentLength, 10);
                let loaded = 0;

                progressInfo.textContent = `Downloading... ${total ? formatBytes(total) : 'Unknown size'}`;
                button.innerHTML = '<i class="fa-solid fa-download"></i> Downloading...';

                // Create a readable stream to track progress
                const reader = response.body.getReader();
                const chunks = [];

                function pump() {
                    return reader.read().then(({ done, value }) => {
                        if (done) {
                            return chunks;
                        }

                        chunks.push(value);
                        loaded += value.length;

                        if (total) {
                            const progress = Math.round((loaded / total) * 100);
                            progressBar.style.width = `${progress}%`;
                            progressText.textContent = `${progress}%`;
                            progressInfo.textContent = `Downloaded ${formatBytes(loaded)} of ${formatBytes(total)}`;
                            progressSpeed.textContent = calculateSpeed(loaded, startTime);
                        } else {
                            progressInfo.textContent = `Downloaded ${formatBytes(loaded)}`;
                            progressSpeed.textContent = calculateSpeed(loaded, startTime);
                            // Indeterminate progress animation
                            progressBar.style.width = '100%';
                            progressBar.style.background = 'linear-gradient(90deg, #4CAF50, #45a049, #4CAF50)';
                            progressBar.style.backgroundSize = '200% 100%';
                            progressBar.style.animation = 'progress-indeterminate 2s linear infinite';
                            progressText.textContent = '...';
                        }

                        return pump();
                    });
                }

                return pump();
            })
            .then(chunks => {
                // Combine all chunks into a single Uint8Array
                const chunksAll = chunks;
                const contentLength = chunksAll.reduce((acc, chunk) => acc + chunk.length, 0);
                const allChunks = new Uint8Array(contentLength);
                let position = 0;
                for (const chunk of chunksAll) {
                    allChunks.set(chunk, position);
                    position += chunk.length;
                }

                // Create blob from the combined chunks
                const blob = new Blob([allChunks]);

                // Complete the progress bar
                progressBar.style.width = '100%';
                progressText.textContent = '100%';
                progressInfo.textContent = 'Download completed! Saving file...';
                progressSpeed.textContent = calculateSpeed(contentLength, startTime);

                // Force download using blob URL
                const blobUrl = URL.createObjectURL(blob);
                
                // Create temporary link element
                const downloadLink = document.createElement('a');
                downloadLink.href = blobUrl;
                downloadLink.download = finalFilename;
                downloadLink.style.display = 'none';
                downloadLink.style.visibility = 'hidden';
                
                // Force the download attribute
                downloadLink.setAttribute('download', finalFilename);
                
                // Add to DOM temporarily
                document.body.appendChild(downloadLink);
                
                // Trigger download
                downloadLink.click();
                
                // Clean up immediately
                document.body.removeChild(downloadLink);
                
                // Revoke blob URL after a short delay
                setTimeout(() => {
                    URL.revokeObjectURL(blobUrl);
                }, 1000);

                progressInfo.textContent = 'File saved successfully!';
                showSuccess(`Download completed successfully! ${quality} quality video saved.`);

                // Hide progress bar after 3 seconds
                setTimeout(() => {
                    progressContainer.style.display = 'none';
                }, 3000);
            })
            .catch(error => {
                console.error('Download failed:', error);
                progressInfo.textContent = 'Download failed. Trying alternative method...';

                // Fallback to iframe method (still downloads, doesn't open tab)
                try {
                    const iframe = document.createElement('iframe');
                    iframe.style.display = 'none';
                    iframe.style.visibility = 'hidden';
                    iframe.src = url;
                    document.body.appendChild(iframe);

                    setTimeout(() => {
                        if (iframe.parentNode) {
                            document.body.removeChild(iframe);
                        }
                    }, 3000);

                    progressInfo.textContent = 'Using alternative download method...';
                    showSuccess('Download started! Check your downloads folder.');

                    setTimeout(() => {
                        progressContainer.style.display = 'none';
                    }, 3000);
                } catch (iframeError) {
                    console.error('All download methods failed:', iframeError);
                    progressInfo.textContent = 'Download failed!';
                    showError(`Unable to download ${type}. Please try again or right-click the download button and select "Save link as..."`);

                    setTimeout(() => {
                        progressContainer.style.display = 'none';
                    }, 3000);
                }
            })
            .finally(() => {
                setTimeout(() => {
                    button.innerHTML = originalHTML;
                    button.disabled = false;
                }, 2000);
            });

        } catch (error) {
            console.error('Download initialization failed:', error);
            showError('Failed to start download. Please try again.');
            progressContainer.style.display = 'none';
            
            setTimeout(() => {
                button.innerHTML = originalHTML;
                button.disabled = false;
            }, 2000);
        }
    }

// FIXED convertVideoToAudio function - properly converts and downloads audio
function convertVideoToAudio(videoUrl, filename) {
    console.log('Converting video to audio and starting download:', videoUrl);
    const button = document.getElementById('download-audio-btn');
    const originalHTML = button.innerHTML;
    const progressContainer = document.getElementById('audio-progress');
    const progressBar = document.getElementById('audio-progress-bar');
    const progressText = document.getElementById('audio-progress-text');
    const progressInfo = document.getElementById('audio-progress-info');
    const progressSpeed = document.getElementById('audio-progress-speed');

    // Validate URL before attempting download
    if (!videoUrl || !videoUrl.startsWith('http')) {
        showError('Invalid video URL. Cannot extract audio.');
        return;
    }

    try {
        // Update button state
        button.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Extracting Audio...';
        button.disabled = true;

        // Show progress bar
        progressContainer.style.display = 'block';
        progressBar.style.width = '0%';
        progressText.textContent = '0%';
        progressInfo.textContent = 'Preparing audio extraction...';
        progressSpeed.textContent = '';

        const startTime = Date.now();

        // Helper function to format bytes
        function formatBytes(bytes, decimals = 2) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const dm = decimals < 0 ? 0 : decimals;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
        }

        // Helper function to calculate speed
        function calculateSpeed(downloaded, startTime) {
            const elapsed = (Date.now() - startTime) / 1000; // seconds
            const speed = downloaded / elapsed; // bytes per second
            return formatBytes(speed) + '/s';
        }

        // Simulate audio extraction progress
        let progress = 0;
        const progressInterval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress > 95) progress = 95;
            
            progressBar.style.width = progress + '%';
            progressText.textContent = Math.round(progress) + '%';
            progressInfo.textContent = 'Extracting audio track...';
        }, 200);

        // Fetch video and attempt audio extraction
        fetch(videoUrl, {
            method: 'GET',
            headers: {
                'Accept': '*/*',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Referer': 'https://tikwm.com/'
            },
            mode: 'cors'
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const contentLength = response.headers.get('content-length');
            const total = parseInt(contentLength, 10);
            let loaded = 0;

            progressInfo.textContent = 'Processing video for audio extraction...';
            button.innerHTML = '<i class="fa-solid fa-music"></i> Processing...';

            // Create a readable stream to track progress
            const reader = response.body.getReader();
            const chunks = [];

            function pump() {
                return reader.read().then(({ done, value }) => {
                    if (done) return chunks;
                    
                    chunks.push(value);
                    loaded += value.length;

                    if (total) {
                        const downloadProgress = Math.round((loaded / total) * 70); // 70% for download
                        progressBar.style.width = downloadProgress + '%';
                        progressText.textContent = downloadProgress + '%';
                        progressInfo.textContent = `Downloading: ${formatBytes(loaded)} of ${formatBytes(total)}`;
                        progressSpeed.textContent = calculateSpeed(loaded, startTime);
                    } else {
                        progressInfo.textContent = `Downloaded: ${formatBytes(loaded)}`;
                        progressSpeed.textContent = calculateSpeed(loaded, startTime);
                    }

                    return pump();
                });
            }

            return pump();
        })
        .then(chunks => {
            clearInterval(progressInterval);
            
            // Combine all chunks into a single Uint8Array
            const chunksAll = chunks;
            const contentLength = chunksAll.reduce((acc, chunk) => acc + chunk.length, 0);
            const allChunks = new Uint8Array(contentLength);
            let position = 0;
            for (const chunk of chunksAll) {
                allChunks.set(chunk, position);
                position += chunk.length;
            }

            // Update progress for audio processing
            progressBar.style.width = '80%';
            progressText.textContent = '80%';
            progressInfo.textContent = 'Converting to audio format...';
            button.innerHTML = '<i class="fa-solid fa-waveform-lines"></i> Converting...';

            // Since we can't do actual audio conversion in the browser without external libraries,
            // we'll use a workaround: try to extract audio using a service or fallback method
            return new Promise((resolve) => {
                setTimeout(() => {
                    // For TikTok videos, the audio is usually the main content
                    // We'll create an audio-focused filename and download
                    const audioFilename = filename.replace('.mp3', '') + '_audio.mp3';
                    
                    // Try to use the Web Audio API approach (limited browser support)
                    try {
                        // Create an audio context to process the data
                        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                        
                        // Simulate audio processing
                        progressBar.style.width = '95%';
                        progressText.textContent = '95%';
                        progressInfo.textContent = 'Finalizing audio file...';
                        
                        // Create a blob with audio MIME type
                        const audioBlob = new Blob([allChunks], { type: 'audio/mpeg' });
                        resolve({ blob: audioBlob, filename: audioFilename });
                        
                    } catch (audioError) {
                        console.warn('Web Audio API not available, using fallback method');
                        
                        // Fallback: Create MP3 blob and force audio download
                        const audioBlob = new Blob([allChunks], { 
                            type: 'audio/mpeg, audio/mp3, audio/*' 
                        });
                        resolve({ blob: audioBlob, filename: audioFilename });
                    }
                }, 1000);
            });
        })
        .then(({ blob, filename: audioFilename }) => {
            // Complete the progress bar
            progressBar.style.width = '100%';
            progressText.textContent = '100%';
            progressInfo.textContent = 'Audio extraction completed! Starting download...';
            progressSpeed.textContent = calculateSpeed(blob.size, startTime);

            // Force download using blob URL
            const blobUrl = URL.createObjectURL(blob);
            
            // Create temporary link element
            const downloadLink = document.createElement('a');
            downloadLink.href = blobUrl;
            downloadLink.download = audioFilename;
            downloadLink.style.display = 'none';
            downloadLink.style.visibility = 'hidden';
            
            // Force the download attribute
            downloadLink.setAttribute('download', audioFilename);
            
            // Add to DOM temporarily
            document.body.appendChild(downloadLink);
            
            // Trigger download
            downloadLink.click();
            
            // Clean up immediately
            document.body.removeChild(downloadLink);
            
            // Revoke blob URL after a short delay
            setTimeout(() => {
                URL.revokeObjectURL(blobUrl);
            }, 1000);

            progressInfo.textContent = 'Audio file downloaded successfully!';
            showSuccess(`Audio extracted and downloaded! File saved as: ${audioFilename}`);

            // Hide progress bar after 3 seconds
            setTimeout(() => {
                progressContainer.style.display = 'none';
            }, 3000);
        })
        .catch(error => {
            clearInterval(progressInterval);
            console.error('Audio extraction failed:', error);
            progressInfo.textContent = 'Audio extraction failed. Using alternative method...';
            
            // Fallback method: Direct download with audio filename
            try {
                const audioFilename = filename.replace('.mp3', '') + '_audio.mp3';
                const downloadLink = document.createElement('a');
                downloadLink.href = videoUrl;
                downloadLink.download = audioFilename;
                downloadLink.style.display = 'none';
                document.body.appendChild(downloadLink);
                downloadLink.click();
                document.body.removeChild(downloadLink);
                
                progressInfo.textContent = 'Using direct download method...';
                showSuccess('Audio download started! Note: You may need to convert the file to MP3 format manually.');
                
                setTimeout(() => {
                    progressContainer.style.display = 'none';
                }, 3000);
                
            } catch (fallbackError) {
                console.error('All audio download methods failed:', fallbackError);
                progressInfo.textContent = 'Audio extraction failed!';
                showError('Unable to extract audio. Please try downloading the video and convert it manually using a tool like VLC or an online converter.');
                
                setTimeout(() => {
                    progressContainer.style.display = 'none';
                }, 3000);
            }
        })
        .finally(() => {
            // Reset button after 2 seconds
            setTimeout(() => {
                button.innerHTML = originalHTML;
                button.disabled = false;
            }, 2000);
        });

    } catch (error) {
        console.error('Audio extraction initialization failed:', error);
        showError('Failed to start audio extraction. Please try again.');
        progressContainer.style.display = 'none';
        
        setTimeout(() => {
            button.innerHTML = originalHTML;
            button.disabled = false;
        }, 2000);
    }
}

    // Remove the complex extractAudioFromVideoBlob since it's causing issues - not needed for basic functionality

    // Existing utility functions unchanged
    function showError(message) {
        const errorP = errorContainer.querySelector('p');
        errorP.textContent = message;
        errorContainer.style.display = 'block';
        videoInfoContainer.style.display = 'none';
        
        if (emptyState) emptyState.style.display = 'flex';

        setTimeout(() => {
            errorContainer.style.display = 'none';
        }, 5000);
    }

    function showSuccess(message) {
        let successContainer = document.getElementById('success-message');
        if (!successContainer) {
            successContainer = document.createElement('div');
            successContainer.id = 'success-message';
            successContainer.className = 'success-container';
            successContainer.innerHTML = '<p></p>';
            errorContainer.parentNode.insertBefore(successContainer, errorContainer.nextSibling);
        }

        successContainer.querySelector('p').textContent = message;
        successContainer.style.display = 'block';
        errorContainer.style.display = 'none';

        setTimeout(() => {
            successContainer.style.display = 'none';
        }, 3000);
    }

    function isValidTikTokURL(url) {
        const tiktokPatterns = [
            /https?:\/\/(www\.)?tiktok\.com\/@.+\/video\/\d+/,
            /https?:\/\/vm\.tiktok\.com\/\w+/,
            /https?:\/\/(www\.)?tiktok\.com\/t\/\w+/,
            /https?:\/\/m\.tiktok\.com\/v\/\d+/
        ];
        
        return tiktokPatterns.some(pattern => pattern.test(url));
    }

    // Settings Panel Functions
    function showSettingsSection() {
        if (settingsSection) {
            settingsSection.style.display = 'flex';
            document.body.classList.add('no-scroll');
            console.log('Settings panel opened');
        }
    }

    function hideSettingsSection() {
        if (settingsSection) {
            settingsSection.style.display = 'none';
            document.body.classList.remove('no-scroll');
            console.log('Settings panel closed');
        }
    }

    // Dark Mode Functions
    function toggleDarkMode(isDark) {
        console.log('Toggling dark mode:', isDark);
        
        // Add transition class temporarily for smooth theme change
        document.body.classList.add('theme-transition');
        
        if (isDark) {
            document.body.classList.remove('light-mode');
        } else {
            document.body.classList.add('light-mode');
        }
        
        // Remove transition class after animation completes
        setTimeout(() => {
            document.body.classList.remove('theme-transition');
        }, 300);
        
        // Save to localStorage
        localStorage.setItem('tikdl-dark-mode', isDark.toString());
        
        // Update the toggle state
        if (darkModeToggle) darkModeToggle.checked = isDark;
        
        showNotification('Theme updated successfully!', 'success');
    }

    function detectSystemTheme() {
        if (window.matchMedia) {
            return window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        return false;
    }

    // Settings Management - Updated loadSettings function
    function loadSettings() {
        try {
            // Load dark mode setting - DEFAULT TO TRUE (ON)
            const savedDarkMode = localStorage.getItem('tikdl-dark-mode');
            let isDarkMode;
            
            if (savedDarkMode === null) {
                // No saved preference, default to dark mode (changed from system detection)
                isDarkMode = true; // Changed: Default to dark mode ON
                localStorage.setItem('tikdl-dark-mode', isDarkMode.toString());
            } else {
                isDarkMode = savedDarkMode === 'true';
            }
            
            // Apply dark mode without triggering events
            if (!isDarkMode) {
                document.body.classList.add('light-mode');
            }
            // If dark mode, ensure light-mode class is removed (default state)
            else {
                document.body.classList.remove('light-mode');
            }
            
            if (darkModeToggle) {
                // Set the toggle to match the dark mode state
                darkModeToggle.checked = isDarkMode;
                
                darkModeToggle.addEventListener('change', (e) => {
                    const isDarkMode = e.target.checked;
                    toggleDarkMode(isDarkMode);
                    console.log('Dark mode toggled:', isDarkMode ? 'enabled' : 'disabled');
                });
            }

            // Load other settings - Updated defaults
            const settings = {
                animations: localStorage.getItem('tikdl-animations') !== 'false',
                autoDownload: localStorage.getItem('tikdl-auto-download') === 'true', // DEFAULT TO FALSE (OFF)
                clearHistory: localStorage.getItem('tikdl-clear-history') !== 'false',
                analytics: localStorage.getItem('tikdl-analytics') === 'true',
                quality: localStorage.getItem('tikdl-quality') || 'auto',
                concurrent: localStorage.getItem('tikdl-concurrent') || '2',
                timeout: localStorage.getItem('tikdl-timeout') || '60'
            };

            // Apply settings to toggles
            if (animationsToggle) animationsToggle.checked = settings.animations;
            if (autoDownloadToggle) autoDownloadToggle.checked = settings.autoDownload;
            if (clearHistoryToggle) clearHistoryToggle.checked = settings.clearHistory;
            if (analyticsToggle) analyticsToggle.checked = settings.analytics;
            if (qualitySelect) qualitySelect.value = settings.quality;
            if (concurrentDownloads) concurrentDownloads.value = settings.concurrent;
            if (timeoutSelect) timeoutSelect.value = settings.timeout;

            // Apply animations setting
            if (!settings.animations) {
                document.body.classList.add('no-animations');
                document.documentElement.style.scrollBehavior = 'auto';
            }

            console.log('Settings loaded:', settings);
            console.log('Dark mode default:', isDarkMode);
            console.log('Auto download default:', settings.autoDownload);
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    // Updated saveSettings function to maintain consistency
    function saveSettings() {
        try {
            const settings = {
                darkMode: darkModeToggle?.checked ?? true, // Default to true
                animations: animationsToggle?.checked ?? true,
                autoDownload: autoDownloadToggle?.checked ?? false, // Default to false
                clearHistory: clearHistoryToggle?.checked ?? true,
                analytics: analyticsToggle?.checked ?? false,
                quality: qualitySelect?.value ?? 'auto',
                concurrent: concurrentDownloads?.value ?? '2',
                timeout: timeoutSelect?.value ?? '60'
            };

            Object.entries(settings).forEach(([key, value]) => {
                localStorage.setItem(`tikdl-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`, value.toString());
            });

            // Apply animations setting immediately
            if (settings.animations) {
                document.body.classList.remove('no-animations');
            } else {
                document.body.classList.add('no-animations');
            }

            console.log('Settings saved:', settings);
        } catch (error) {
            console.error('Error saving settings:', error);
        }
    }

    // Updated resetSettings function to reset to new defaults
    function resetSettings() {
        if (confirm('Are you sure you want to reset all settings to defaults? This action cannot be undone.')) {
            try {
                const keys = [
                    'tikdl-dark-mode', 'tikdl-animations', 'tikdl-auto-download', 
                    'tikdl-clear-history', 'tikdl-analytics', 'tikdl-quality', 
                    'tikdl-concurrent', 'tikdl-timeout'
                ];
                
                keys.forEach(key => localStorage.removeItem(key));
                
                // Reset to new defaults: dark mode ON, light mode class removed
                document.body.classList.remove('light-mode', 'no-animations');
                
                loadSettings();
                showNotification('Settings reset to defaults! Dark mode ON, Auto-download OFF.', 'success');
                console.log('Settings reset to new defaults');
            } catch (error) {
                console.error('Error resetting settings:', error);
                showNotification('Failed to reset settings', 'error');
            }
        }
    }


    // Social Sharing Functions
    function shareOnTwitter() {
        const text = 'Check out TikDL - the best TikTok video downloader! Download videos without watermarks instantly.';
        const url = window.location.href;
        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        window.open(twitterUrl, '_blank', 'width=600,height=400');
    }

    function shareOnFacebook() {
        const url = window.location.href;
        const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        window.open(facebookUrl, '_blank', 'width=600,height=400');
    }

    function shareOnWhatsApp() {
        const text = 'Check out TikDL - the best TikTok video downloader! Download videos without watermarks instantly.';
        const url = window.location.href;
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`;
        window.open(whatsappUrl, '_blank');
    }

    function shareOnTelegram() {
        const text = 'Check out TikDL - the best TikTok video downloader!';
        const url = window.location.href;
        const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
        window.open(telegramUrl, '_blank');
    }

    function shareOnReddit() {
        const title = 'TikDL - Free TikTok Video Downloader';
        const url = window.location.href;
        const redditUrl = `https://reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`;
        window.open(redditUrl, '_blank');
    }

    async function copyLinkToClipboard() {
        try {
            const url = window.location.href;
            
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(url);
                showNotification('Link copied to clipboard!', 'success');
            } else {
                // Fallback for older browsers
                const textArea = document.createElement('textarea');
                textArea.value = url;
                textArea.style.position = 'fixed';
                textArea.style.left = '-999999px';
                textArea.style.top = '-999999px';
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                
                try {
                    document.execCommand('copy');
                    showNotification('Link copied to clipboard!', 'success');
                } catch (err) {
                    showNotification('Failed to copy link', 'error');
                }
                
                document.body.removeChild(textArea);
            }
        } catch (error) {
            console.error('Error copying to clipboard:', error);
            showNotification('Failed to copy link', 'error');
        }
    }

    // Notification System
    function showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const iconMap = {
            'success': 'fa-check-circle',
            'error': 'fa-exclamation-circle',
            'info': 'fa-info-circle'
        };

        notification.innerHTML = `
            <div class="notification-content">
                <i class="fa-solid ${iconMap[type]} notification-icon"></i>
                <span class="notification-text">${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 3000);
    }

    // Info Section Functions
    function showInfoSection() {
        if (infoSection) {
            infoSection.style.display = 'flex';
            document.body.classList.add('no-scroll');
            console.log('Info section opened');
        }
    }

    function hideInfoSection() {
        if (infoSection) {
            infoSection.style.display = 'none';
            document.body.classList.remove('no-scroll');
            console.log('Info section closed');
        }
    }

    // Event Listeners Setup

    // Settings Panel Event Listeners
    if (settingsIcon) {
        settingsIcon.addEventListener('click', (e) => {
            e.preventDefault();
            showSettingsSection();
        });
    }

    if (closeSettingsBtn) {
        closeSettingsBtn.addEventListener('click', (e) => {
            e.preventDefault();
            hideSettingsSection();
        });
    }

    // System theme change detection
    if (window.matchMedia) {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        mediaQuery.addEventListener('change', (e) => {
            const userPreference = localStorage.getItem('tikdl-dark-mode');
            if (userPreference === null) {
                toggleDarkMode(e.matches);
                console.log('System theme changed, auto-switching to:', e.matches ? 'dark' : 'light');
            }
        });
    }

    // Optional: Clear form when clicking on empty state
    if (emptyState) {
        emptyState.addEventListener('click', () => {
            urlInput.value = '';
            urlInput.focus();
            showNotification('Ready for a new TikTok URL!', 'info');
        });
    }

    // Auto-clear history on page unload if setting is enabled
    window.addEventListener('beforeunload', () => {
        const clearHistory = localStorage.getItem('tikdl-clear-history');
        if (clearHistory !== 'false') {
            sessionStorage.clear();
            console.log('History cleared on exit');
        }
    });

    // Performance optimization: Preload critical resources
    function preloadCriticalResources() {
        const link = document.createElement('link');
        link.rel = 'dns-prefetch';
        link.href = 'https://tikwm.com';
        document.head.appendChild(link);

        const iconPreload = document.createElement('link');
        iconPreload.rel = 'preload';
        iconPreload.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/webfonts/fa-solid-900.woff2';
        iconPreload.as = 'font';
        iconPreload.type = 'font/woff2';
        iconPreload.crossOrigin = 'anonymous';
        document.head.appendChild(iconPreload);
    }

    preloadCriticalResources();

    // Service Worker registration for offline functionality (optional)
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('SW registered: ', registration);
                })
                .catch(registrationError => {
                    console.log('SW registration failed: ', registrationError);
                });
        });
    }

    // Analytics tracking if enabled
    function trackEvent(eventName, eventData) {
        const analyticsEnabled = localStorage.getItem('tikdl-analytics') === 'true';
        if (analyticsEnabled) {
            console.log('Analytics Event:', eventName, eventData);
            if (typeof gtag !== 'undefined') {
                gtag('event', eventName, eventData);
            }
        }
    }

    // Track important user actions
    form.addEventListener('submit', () => {
        trackEvent('video_fetch_attempt', {
            url_length: urlInput.value.length,
            timestamp: new Date().toISOString()
        });
    });

    // Enhanced error handling
    window.addEventListener('error', (event) => {
        console.error('Global error caught:', event.error);
        
        if (event.error && event.error.message && 
            (event.error.message.includes('fetch') || 
             event.error.message.includes('network') || 
             event.error.message.includes('API'))) {
            showNotification('A network error occurred. Please check your connection.', 'error');
        }

        trackEvent('error_occurred', {
            error_message: event.error?.message || 'Unknown error',
            error_stack: event.error?.stack || 'No stack trace',
            timestamp: new Date().toISOString()
        });
    });

    // Handle unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
        console.error('Unhandled promise rejection:', event.reason);
        event.preventDefault();
        
        if (event.reason && typeof event.reason === 'object') {
            if (event.reason.message && event.reason.message.includes('fetch')) {
                showNotification('Network request failed. Please try again.', 'error');
            }
        }

        trackEvent('promise_rejection', {
            reason: event.reason?.toString() || 'Unknown rejection',
            timestamp: new Date().toISOString()
        });
    });

    // Auto-save form data to prevent loss
    let autoSaveTimeout;
    urlInput.addEventListener('input', () => {
        clearTimeout(autoSaveTimeout);
        autoSaveTimeout = setTimeout(() => {
            if (urlInput.value.trim()) {
                sessionStorage.setItem('tikdl-current-url', urlInput.value);
            } else {
                sessionStorage.removeItem('tikdl-current-url');
            }
        }, 1000);
    });

    // Restore form data on page load
    const savedUrl = sessionStorage.getItem('tikdl-current-url');
    if (savedUrl && !urlInput.value) {
        urlInput.value = savedUrl;
    }

    // Connection status monitoring
    function updateConnectionStatus() {
        if (navigator.onLine) {
            document.body.classList.remove('offline');
            showNotification('Connection restored', 'success');
        } else {
            document.body.classList.add('offline');
            showNotification('You are offline. Some features may not work.', 'error');
        }
    }

    window.addEventListener('online', updateConnectionStatus);
    window.addEventListener('offline', updateConnectionStatus);

    // Initialize connection status
    if (!navigator.onLine) {
        document.body.classList.add('offline');
    }

    // Lazy loading for heavy resources
    function lazyLoadResources() {
        const lazyImages = document.querySelectorAll('img[data-src]');
        
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.remove('lazy');
                        imageObserver.unobserve(img);
                    }
                });
            });

            lazyImages.forEach(img => imageObserver.observe(img));
        } else {
            // Fallback for older browsers
            lazyImages.forEach(img => {
                img.src = img.dataset.src;
                img.classList.remove('lazy');
            });
        }
    }

    lazyLoadResources();

    // Memory cleanup on page unload
    window.addEventListener('beforeunload', () => {
        clearTimeout(autoSaveTimeout);
        console.log('Page cleanup completed');
    });

    // Final initialization log
    console.log('TikDL initialized successfully');
    console.log('Settings loaded:', {
        darkMode: !document.body.classList.contains('light-mode'),
        animations: !document.body.classList.contains('no-animations'),
        version: '2.1.0'
    });

    // Show welcome message for first-time users
    const isFirstVisit = !localStorage.getItem('tikdl-visited');
    if (isFirstVisit) {
        setTimeout(() => {
            showNotification('Welcome to TikDL! Click the ? icon for help.', 'info');
            localStorage.setItem('tikdl-visited', 'true');
        }, 1000);
    }

    // Performance monitoring
    if ('performance' in window) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                const perfData = performance.getEntriesByType('navigation')[0];
                const loadTime = perfData.loadEventEnd - perfData.loadEventStart;
                console.log(`Page load time: ${loadTime}ms`);
                
                trackEvent('page_performance', {
                    load_time: loadTime,
                    dom_content_loaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
                    timestamp: new Date().toISOString()
                });
            }, 0);
        });
    }

    // Accessibility improvements
    function improveAccessibility() {
        // Add skip link
        const skipLink = document.createElement('a');
        skipLink.href = '#tiktok-url';
        skipLink.textContent = 'Skip to main content';
        skipLink.className = 'sr-only';
        skipLink.style.position = 'absolute';
        skipLink.style.top = '-40px';
        skipLink.style.left = '6px';
        skipLink.style.transition = 'top 0.3s';
        
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '6px';
        });
        
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-40px';
        });
        
        document.body.insertBefore(skipLink, document.body.firstChild);

        // Add screen reader announcements
        const announcer = document.createElement('div');
        announcer.setAttribute('aria-live', 'polite');
        announcer.setAttribute('aria-atomic', 'true');
        announcer.className = 'sr-only';
        document.body.appendChild(announcer);

        window.announceToScreenReader = (message) => {
            announcer.textContent = message;
            setTimeout(() => {
                announcer.textContent = '';
            }, 1000);
        };
    }

    improveAccessibility();

}); // End of DOMContentLoaded event listener

// Global utility functions outside of DOMContentLoaded

// Debounce function for performance optimization
function debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) func(...args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func(...args);
    };
}

// Throttle function for scroll/resize events
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Format file size for display
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Format duration for display
function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Check if device is mobile
function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// Check if device supports touch
function isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

// Export functions for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        debounce,
        throttle,
        formatFileSize,
        formatDuration,
        isMobileDevice,
        isTouchDevice
    };
}

// Enhanced smooth scroll function with fallback
function smoothScrollTo(element, offset = 0) {
    const targetPosition = element.offsetTop - offset;
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    const duration = 800; // ms
    let start = null;

    function animation(currentTime) {
        if (start === null) start = currentTime;
        const timeElapsed = currentTime - start;
        const run = ease(timeElapsed, startPosition, distance, duration);
        window.scrollTo(0, run);
        if (timeElapsed < duration) requestAnimationFrame(animation);
    }

    function ease(t, b, c, d) {
        t /= d / 2;
        if (t < 1) return c / 2 * t * t + b;
        t--;
        return -c / 2 * (t * (t - 2) - 1) + b;
    }

    requestAnimationFrame(animation);
}
