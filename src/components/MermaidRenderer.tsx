import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { useTheme } from '../hooks/useTheme';

interface MermaidRendererProps {
    chart: string;
    /** Optional fixed height. If not provided, auto-sizes to content. */
    height?: number;
}

/**
 * MermaidRenderer
 * Renders a Mermaid.js diagram inside a WebView.
 * It auto-resizes to fit the rendered SVG content.
 */
export function MermaidRenderer({ chart, height: fixedHeight }: MermaidRendererProps) {
    const { colors, isDark } = useTheme();
    const [webViewHeight, setWebViewHeight] = useState(fixedHeight || 300);
    const [isLoading, setIsLoading] = useState(true);
    const webViewRef = useRef<WebView>(null);

    const onMessage = useCallback((event: WebViewMessageEvent) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'resize' && data.height) {
                setWebViewHeight(Math.ceil(data.height) + 20); // small padding
                setIsLoading(false);
            } else if (data.type === 'error') {
                console.warn('[MermaidRenderer] Render error:', data.message);
                setIsLoading(false);
            }
        } catch (e) {
            // ignore parse errors
        }
    }, []);

    const theme = isDark ? 'dark' : 'default';
    const bgColor = isDark ? '#1E1E1E' : '#FFFFFF';
    const textColor = isDark ? '#D4D4D4' : '#333333';

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            background-color: ${bgColor};
            display: flex;
            justify-content: center;
            align-items: center;
            overflow: hidden;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        #mermaid-container {
            width: 100%;
            display: flex;
            justify-content: center;
            padding: 12px;
        }
        #mermaid-container svg {
            max-width: 100% !important;
            height: auto !important;
        }
        .error {
            color: #ff6b6b;
            padding: 16px;
            text-align: center;
            font-size: 14px;
        }
    </style>
    <script src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"><\/script>
</head>
<body>
    <div id="mermaid-container">
        <pre class="mermaid">
${chart.replace(/</g, '&lt;').replace(/>/g, '&gt;')}
        </pre>
    </div>
    <script>
        mermaid.initialize({
            startOnLoad: true,
            theme: '${theme}',
            securityLevel: 'loose',
            flowchart: {
                useMaxWidth: true,
                htmlLabels: true,
                curve: 'basis'
            },
            themeVariables: {
                fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif',
                fontSize: '14px',
                primaryColor: '${isDark ? '#4F8EF7' : '#4F8EF7'}',
                primaryTextColor: '${textColor}',
                primaryBorderColor: '${isDark ? '#555' : '#ccc'}',
                lineColor: '${isDark ? '#888' : '#666'}',
                secondaryColor: '${isDark ? '#2D2D2D' : '#F0F4FF'}',
                tertiaryColor: '${isDark ? '#333' : '#E8ECEF'}'
            }
        });

        // Wait for mermaid to render, then report height
        mermaid.run().then(() => {
            setTimeout(() => {
                const container = document.getElementById('mermaid-container');
                if (container) {
                    const height = container.scrollHeight;
                    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'resize', height }));
                }
            }, 200);
        }).catch((err) => {
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', message: err.message || 'Mermaid render failed' }));
        });
    <\/script>
</body>
</html>`;

    return (
        <View style={[styles.container, { backgroundColor: bgColor, borderColor: colors.border }]}>
            {isLoading && (
                <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="small" color={colors.primary} />
                </View>
            )}
            <WebView
                ref={webViewRef}
                originWhitelist={['*']}
                source={{ html: htmlContent }}
                style={[styles.webView, { height: webViewHeight }]}
                onMessage={onMessage}
                scrollEnabled={false}
                nestedScrollEnabled={false}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                showsHorizontalScrollIndicator={false}
                showsVerticalScrollIndicator={false}
                overScrollMode="never"
                setBuiltInZoomControls={false}
                cacheEnabled={true}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginVertical: 8,
        borderRadius: 12,
        borderWidth: 1,
        overflow: 'hidden',
    },
    webView: {
        width: '100%',
        backgroundColor: 'transparent',
    },
    loadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
