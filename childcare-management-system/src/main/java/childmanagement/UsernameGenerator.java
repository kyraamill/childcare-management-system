package childmanagement;

import java.util.Random;


public class UsernameGenerator{
    public static String GenerateUsername(String firstName, String lastName){
        String f2 = firstName.substring(0, 2);
        String l2 = lastName.substring(0, 2);
        boolean exists = true;
        Random rand = new Random();
        String username = "";
        while(exists){
            username = CombineUsername(f2, l2, rand);

        }

        return username;
    }

    private static String CombineUsername(String f2, String l2, Random rand){
        int number = rand.nextInt((99 - 10) + 1) + 10;
        String username = f2 + l2 + String.valueOf(number);
        return username;
    }
}