import javax.swing.*;
import javax.swing.event.DocumentEvent;
import javax.swing.event.DocumentListener;
import java.awt.*;
import java.io.FileWriter;
import java.io.IOException;
import java.util.*;

public class TypingGame {

    static String selectedText = "";
    static boolean isRunning = false;
    static int timeLeft = 60;

    static java.util.Timer timer;
    static java.util.List<Integer> wpmHistory = new ArrayList<>();

    public static void main(String[] args) {

        // ===== 黑色主题 =====
        setDarkTheme();

        JFrame frame = new JFrame("Typing Trainer Fixed Version");
        frame.setSize(850, 550);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setLayout(new BorderLayout(10, 10));

        // ===== 顶部 =====
        JLabel timerLabel = new JLabel("Time: 60s");
        JLabel resultLabel = new JLabel("WPM: 0 | Accuracy: 0%");
        JProgressBar progressBar = new JProgressBar(0, 100);

        JComboBox<String> levelBox = new JComboBox<>(new String[]{"Easy", "Medium", "Hard"});
        JButton startBtn = new JButton("Start Test");

        JPanel top = new JPanel(new FlowLayout(FlowLayout.LEFT));
        top.add(new JLabel("Level:"));
        top.add(levelBox);
        top.add(startBtn);
        top.add(timerLabel);

        // ===== 题目区 =====
        JTextArea textArea = new JTextArea();
        textArea.setFont(new Font("Consolas", Font.BOLD, 18));
        textArea.setLineWrap(true);
        textArea.setEditable(false);
        textArea.setBackground(new Color(30, 30, 30));
        textArea.setForeground(Color.WHITE);

        // ===== 输入区 =====
        JTextArea inputArea = new JTextArea();
        inputArea.setFont(new Font("Consolas", Font.PLAIN, 18));
        inputArea.setBackground(new Color(20, 20, 20));
        inputArea.setForeground(Color.WHITE);
        inputArea.setEnabled(false);

        JScrollPane inputScroll = new JScrollPane(inputArea);

        // ===== 文本库 =====
        String[] texts = {
                "Java is a popular programming language used in software development.",
                "Typing speed improves with daily practice.",
                "Swing GUI programming is powerful for desktop apps."
        };

        Random random = new Random();

        // ===== 实时监听 =====
        inputArea.getDocument().addDocumentListener(new DocumentListener() {

            void update() {
                if (!isRunning) return;

                String user = inputArea.getText();

                // ===== accuracy =====
                int correct = 0;
                int len = Math.min(user.length(), selectedText.length());

                for (int i = 0; i < len; i++) {
                    if (user.charAt(i) == selectedText.charAt(i)) {
                        correct++;
                    }
                }

                double acc = selectedText.length() == 0 ? 0 :
                        (double) correct / selectedText.length() * 100;

                // ===== WPM =====
                int wpm = user.trim().isEmpty() ? 0 :
                        user.trim().split("\\s+").length;

                wpmHistory.add(wpm);

                resultLabel.setText("WPM: " + wpm + " | Accuracy: " + String.format("%.1f", acc) + "%");

                // ===== progress =====
                progressBar.setValue((int) ((60 - timeLeft) / 60.0 * 100));
            }

            public void insertUpdate(DocumentEvent e) { update(); }
            public void removeUpdate(DocumentEvent e) { update(); }
            public void changedUpdate(DocumentEvent e) { update(); }
        });

        // ===== 开始按钮 =====
        startBtn.addActionListener(e -> {

            if (isRunning) return;
            isRunning = true;

            selectedText = texts[random.nextInt(texts.length)];
            textArea.setText(selectedText);

            inputArea.setText("");
            inputArea.setEnabled(true);
            inputArea.requestFocus();

            wpmHistory.clear();
            timeLeft = 60;

            timer = new java.util.Timer();

            timer.scheduleAtFixedRate(new java.util.TimerTask() {

                @Override
                public void run() {

                    timeLeft--;

                    SwingUtilities.invokeLater(() ->
                            timerLabel.setText("Time: " + timeLeft + "s")
                    );

                    if (timeLeft <= 0) {

                        timer.cancel();
                        isRunning = false;

                        SwingUtilities.invokeLater(() -> {

                            inputArea.setEnabled(false);

                            String user = inputArea.getText();

                            int correct = 0;
                            int len = Math.min(user.length(), selectedText.length());

                            for (int i = 0; i < len; i++) {
                                if (user.charAt(i) == selectedText.charAt(i)) correct++;
                            }

                            double acc = selectedText.length() == 0 ? 0 :
                                    (double) correct / selectedText.length() * 100;

                            int wpm = user.trim().isEmpty() ? 0 :
                                    user.trim().split("\\s+").length;

                            resultLabel.setText("WPM: " + wpm + " | Accuracy: " + String.format("%.1f", acc) + "%");

                            saveHistory("WPM:" + wpm + " Accuracy:" + acc);

                            JOptionPane.showMessageDialog(frame,
                                    "Test Finished!\n" +
                                            "WPM: " + wpm + "\n" +
                                            "Accuracy: " + String.format("%.1f", acc) + "%");
                        });
                    }
                }
            }, 1000, 1000);
        });

        // ===== 布局 =====
        frame.add(top, BorderLayout.NORTH);
        frame.add(new JScrollPane(textArea), BorderLayout.CENTER);

        JPanel bottom = new JPanel(new BorderLayout());
        bottom.add(progressBar, BorderLayout.NORTH);
        bottom.add(inputScroll, BorderLayout.CENTER);
        bottom.add(resultLabel, BorderLayout.SOUTH);

        frame.add(bottom, BorderLayout.SOUTH);

        frame.setVisible(true);
    }

    // ===== 黑色主题 =====
    static void setDarkTheme() {
        UIManager.put("control", new Color(30, 30, 30));
        UIManager.put("text", Color.WHITE);
        UIManager.put("nimbusBase", new Color(18, 30, 49));
        UIManager.put("nimbusLightBackground", new Color(30, 30, 30));
    }

    // ===== 历史记录 =====
    static void saveHistory(String data) {
        try {
            FileWriter fw = new FileWriter("typing_history.txt", true);
            fw.write(new Date() + " -> " + data + "\n");
            fw.close();
        } catch (IOException ignored) {}
    }
}